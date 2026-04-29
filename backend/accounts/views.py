from django.shortcuts import render
from rest_framework.views import APIView
from rest_framework.generics import RetrieveAPIView
from rest_framework.response import Response
from django.http import JsonResponse
from rest_framework import status
from .serializers import PostSerializer, CommentSerializer,UserSerializer, CommunitiesSerializer,ResourceSerializer, CourseSerializer,NotificationSerializer
from .models import Post, Comment,Notification, Users, Community, Like, Communities, Resource,Course
from .models import Course, CourseKeyPoint, CourseStep, StepVideo, ResourceSheet 
from django.db import transaction
from django.db.models import Count
from django.contrib.auth.models import User
from django.contrib.auth.hashers import make_password, check_password
from ftplib import FTP, error_perm
from django.conf import settings
from django.core.mail import EmailMessage
from django.db.models import Q
from django.shortcuts import get_object_or_404
from django.core.mail import send_mail
from rest_framework.pagination import PageNumberPagination
from tempfile import NamedTemporaryFile
from django.utils import timezone
from datetime import timedelta
from io import BytesIO 
import os
import logging 
from django.db import models
from rest_framework import generics
from .serializers import CourseSerializer, CourseCreateSerializer
from django.db.models.functions import Coalesce
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from .models import ChatRoom, ChatMessage, Users
from .serializers import ChatRoomSerializer, ChatMessageSerializer
from django.db.models import Q

class UserSearchView(APIView):
    def get(self, request):
        search_query = request.query_params.get('q', '')
        current_user_id = request.query_params.get('current_user_id')
        
        if not current_user_id:
            return Response({"error": "current_user_id parameter is required"}, status=status.HTTP_400_BAD_REQUEST)
        
        users = Users.objects.filter(
            Q(username__icontains=search_query) |
            Q(full_name__icontains=search_query)
        ).exclude(user_id=current_user_id)  # Exclude current user
        
        serializer = UserSerializer(users, many=True)
        return Response(serializer.data)
    
class ChatRoomView(APIView):
    def get(self, request):
        user_id = request.query_params.get('user_id')
        if not user_id:
            return Response({"error": "user_id parameter is required"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            user = Users.objects.get(user_id=user_id)
        except Users.DoesNotExist:
            return Response({"error": "User not found"}, status=status.HTTP_404_NOT_FOUND)

        if user.role == 'admin':
            # Admin sees all chats
            chat_rooms = ChatRoom.objects.all()
        else:
            # For non-admin users (real users):
            # 1. Chats with another real/fake user
            # 2. But exclude chats where this user is the fake one in an admin-handled chat

            # Get rooms where user is involved
            all_rooms = ChatRoom.objects.filter(Q(user1=user) | Q(user2=user))

            # Filter out rooms where this user is the fake one and the room has admin-handled messages
            filtered_rooms = []
            for room in all_rooms:
                other_user = room.user1 if room.user2 == user else room.user2
                has_admin_attention = room.messages.filter(requires_admin_attention=True).exists()
                if user.status == 'real':
                    # Real user can see all their chats
                    filtered_rooms.append(room)
                elif user.status == 'fake' and not has_admin_attention:
                    # Fake user can only see chats without admin attention
                    filtered_rooms.append(room)

            chat_rooms = filtered_rooms

        serializer = ChatRoomSerializer(chat_rooms, many=True, context={'request': request})
        return Response(serializer.data)

class ChatMessagesView(APIView):
    def get(self, request, room_name):
        try:
            chat_room = ChatRoom.objects.get(room_name=room_name)
        except ChatRoom.DoesNotExist:
            return Response({"error": "Chat room not found"}, status=status.HTTP_404_NOT_FOUND)
        
        messages = ChatMessage.objects.filter(room=chat_room).order_by('timestamp')
        
        # Mark messages as read if the current user is the receiver
        current_user_id = request.query_params.get('current_user_id')
        if current_user_id:
            messages.filter(receiver__user_id=current_user_id, is_read=False).update(is_read=True)
        
        serializer = ChatMessageSerializer(messages, many=True)
        return Response(serializer.data)

class StartChatView(APIView):
    def post(self, request):
        user1_id = request.data.get('user1_id')
        user2_id = request.data.get('user2_id')
        
        if not user1_id or not user2_id:
            return Response({"error": "Both user IDs are required"}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            # Convert to integers
            user1_id = int(user1_id)
            user2_id = int(user2_id)
            
            user1 = Users.objects.get(user_id=user1_id)
            user2 = Users.objects.get(user_id=user2_id)
        except (Users.DoesNotExist, ValueError) as e:
            if isinstance(e, ValueError):
                return Response({"error": "User IDs must be integers"}, status=status.HTTP_400_BAD_REQUEST)
            return Response({"error": "One or both users not found"}, status=status.HTTP_404_NOT_FOUND)
        
        # Generate a consistent room name regardless of user order
        sorted_ids = sorted([str(user1_id), str(user2_id)])  # Convert to strings before sorting
        room_name = f"chat_{sorted_ids[0]}_{sorted_ids[1]}"
        
        # Get or create the chat room
        chat_room, created = ChatRoom.objects.get_or_create(
            room_name=room_name,
            defaults={
                'user1': user1,
                'user2': user2
            }
        )
        
        serializer = ChatRoomSerializer(chat_room, context={'request': request})
        return Response(serializer.data, status=status.HTTP_201_CREATED if created else status.HTTP_200_OK)

# views.py (updated ChatMessageView)
class ChatMessageView(APIView):
    def post(self, request):
        try:
            # Extract data from request
            room_name = request.data.get('room_name')
            sender_id = request.data.get('sender_id')
            receiver_id = request.data.get('receiver_id')
            content = request.data.get('content')
            
            # Validate required fields
            if not all([room_name, sender_id, receiver_id, content]):
                return Response(
                    {"error": "Missing required fields (room_name, sender_id, receiver_id, content)"},
                    status=status.HTTP_400_BAD_REQUEST
                )

            # Get related objects
            try:
                room = ChatRoom.objects.get(room_name=room_name)
                sender = Users.objects.get(user_id=sender_id)
                receiver = Users.objects.get(user_id=receiver_id)
            except (ChatRoom.DoesNotExist, Users.DoesNotExist) as e:
                return Response(
                    {"error": str(e)},
                    status=status.HTTP_404_NOT_FOUND
                )

            # Check if sender is real and receiver is fake
            requires_admin_attention = False
            is_admin_message = False
            
            if sender.status == 'real' and receiver.status == 'fake':
                requires_admin_attention = True
                # Notify admins
                admins = Users.objects.filter(role='admin')
                for admin in admins:
                    Notification.objects.create(
                        user=admin,
                        content=f"Real user {sender.username} messaged fake user {receiver.username}: {content}",
                        type='fake_message',
                        related_user=sender,
                        room_name=room_name
                    )
            elif sender.role == 'admin' and receiver.status == 'fake':
                # This is an admin replying as a fake user
                is_admin_message = True

            # Create the message
            message = ChatMessage.objects.create(
                room=room,
                sender=sender,
                receiver=receiver,
                content=content,
                requires_admin_attention=requires_admin_attention,
                is_admin_reply=is_admin_message
            )

            # Serialize and return response
            serializer = ChatMessageSerializer(message)
            return Response(serializer.data, status=status.HTTP_201_CREATED)

        except Exception as e:
            logger.error(f"Error creating message: {str(e)}")
            return Response(
                {"error": "Internal server error"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

# In your Django views.py
class MarkMessageReadView(APIView):
    def post(self, request):
        room_name = request.data.get('room_name')
        message_id = request.data.get('message_id')
        user_id = request.data.get('user_id')
        
        try:
            message = ChatMessage.objects.get(
                id=message_id,
                room__room_name=room_name,
                receiver__user_id=user_id
            )
            message.is_read = True
            message.save()
            
            # Also update the unread count for the room
            room = message.room
            room.unread_count = ChatMessage.objects.filter(
                room=room,
                receiver__user_id=user_id,
                is_read=False
            ).count()
            room.save()
            
            return Response({"status": "success"}, status=status.HTTP_200_OK)
            
        except ChatMessage.DoesNotExist:
            return Response({"error": "Message not found"}, status=status.HTTP_404_NOT_FOUND)
        
class AdminReplyView(APIView):
    def post(self, request):
        try:
            admin_id = request.data.get('admin_id')
            room_name = request.data.get('room_name')
            content = request.data.get('content')
            
            if not all([admin_id, room_name, content]):
                return Response({"error": "Missing required fields"}, status=status.HTTP_400_BAD_REQUEST)
            
            # Verify admin
            admin = Users.objects.get(user_id=admin_id, role='admin')
            
            # Get the chat room
            room = ChatRoom.objects.get(room_name=room_name)
            
            # Determine who is the fake user in this conversation
            fake_user = room.user1 if room.user1.status == 'fake' else room.user2
            real_user = room.user2 if room.user1.status == 'fake' else room.user1
            
            # Create the message as if it's from the fake user
            message = ChatMessage.objects.create(
                room=room,
                sender=fake_user,  # Show as coming from fake user
                receiver=real_user,
                content=content,
                is_admin_reply=True  # Mark this as an admin reply
            )
            
            # Mark all messages in this room that need admin attention as handled
            ChatMessage.objects.filter(
                room=room,
                requires_admin_attention=True,
                is_read=False
            ).update(is_read=True)
            
            serializer = ChatMessageSerializer(message)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
            
        except Users.DoesNotExist:
            return Response({"error": "Admin not found"}, status=status.HTTP_404_NOT_FOUND)
        except ChatRoom.DoesNotExist:
            return Response({"error": "Chat room not found"}, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
         
class UserDetailView(APIView):
    """
    View to retrieve detailed information about a specific user with their posts
    """
    def get(self, request, user_id):
        try:
            # Fetch the user with related data
            user = Users.objects.get(user_id=user_id)
            
            # Subquery to count comments for each post
            comments_count = Comment.objects.filter(
                post=OuterRef('pk')
            ).values('post').annotate(
                count=Count('comment_id')
            ).values('count')
            
            # Subquery to count likes for each post
            likes_count = Like.objects.filter(
                post=OuterRef('pk'),
                comment__isnull=True
            ).values('post').annotate(
                count=Count('like_id')
            ).values('count')
            
            # Get all posts by this user with counts and related data
            posts = Post.objects.filter(user=user).annotate(
                no_of_comments=Coalesce(Subquery(comments_count, output_field=models.IntegerField()), 0),
                no_of_likes=Coalesce(Subquery(likes_count, output_field=models.IntegerField()), 0)
            ).select_related('user', 'community').order_by('-created_at')
            
            # Serialize the data
            user_serializer = UserSerializer(user)
            posts_serializer = PostSerializer(posts, many=True)
            
            return Response({
                'user': user_serializer.data,
                'posts': posts_serializer.data,
                'posts_count': posts.count()
            }, status=status.HTTP_200_OK)
            
        except Users.DoesNotExist:
            return Response(
                {"error": "User not found"},
                status=status.HTTP_404_NOT_FOUND
            )
        except Exception as e:
            return Response(
                {"error": str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

# class UserDetailView(APIView):
#     """
#     View to retrieve detailed information about a specific user
#     """
#     def get(self, request, user_id):
#         try:
#             # Fetch the user with related data if needed
#             user = Users.objects.get(user_id=user_id)
            
#             # Serialize the user data
#             serializer = UserSerializer(user)
            
#             # Return the serialized data
#             return Response(serializer.data, status=status.HTTP_200_OK)
            
#         except Users.DoesNotExist:
#             return Response(
#                 {"error": "User not found"},
#                 status=status.HTTP_404_NOT_FOUND
#             )
#         except Exception as e:
#             return Response(
#                 {"error": str(e)},
#                 status=status.HTTP_500_INTERNAL_SERVER_ERROR
#             )
        
class CourseListCreateView(generics.ListCreateAPIView):
    queryset = Course.objects.all()
    
    def get_serializer_class(self):
        if self.request.method == 'POST':
            return CourseCreateSerializer
        return CourseSerializer

    def perform_create(self, serializer):
        serializer.save()

class CourseStatusToggleView(APIView):
    def patch(self, request, course_id):
        course = get_object_or_404(Course, pk=course_id)
        course.status = 'active' if course.status == 'inactive' else 'inactive'
        course.save()
        return Response({'status': course.status}, status=status.HTTP_200_OK)

class CourseRetrieveUpdateDestroyView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Course.objects.all()
    serializer_class = CourseSerializer
    lookup_field = 'id'

class CourseKeyPointsUpdateView(APIView):
    def put(self, request, course_id):
        course = get_object_or_404(Course, pk=course_id)
        key_points_data = request.data.get('key_points', [])
        
        # Delete existing key points
        course.key_points.all().delete()
        
        # Create new ones
        for i, point_data in enumerate(key_points_data):
            CourseKeyPoint.objects.create(
                course=course,
                text=point_data['text'],
                order=i
            )
            
        return Response(status=status.HTTP_200_OK)

class CourseStepsUpdateView(APIView):
    def put(self, request, course_id):
        course = get_object_or_404(Course, pk=course_id)
        steps_data = request.data.get('steps', [])
        
        # Delete existing steps (and their videos via CASCADE)
        course.steps.all().delete()
        
        # Create new steps with videos
        for step_order, step_data in enumerate(steps_data):
            step = CourseStep.objects.create(
                course=course,
                title=step_data['title'],
                description=step_data['description'],
                order=step_order
            )
            # Create videos for this step
            for video_order, video_data in enumerate(step_data.get('videos', [])):
                StepVideo.objects.create(
                    step=step,
                    title=video_data['title'],
                    url=video_data['url'],
                    order=video_order
                )
                
        return Response(status=status.HTTP_200_OK)

class CourseResourceSheetsUpdateView(APIView):
    def put(self, request, course_id):
        course = get_object_or_404(Course, pk=course_id)
        resource_sheets_data = request.data.get('resource_sheets', [])
        
        # Delete existing resource sheets
        course.resource_sheets.all().delete()
        
        # Create new ones
        for sheet_order, sheet_data in enumerate(resource_sheets_data):
            ResourceSheet.objects.create(
                course=course,
                title=sheet_data['title'],
                url=sheet_data['url'],
                order=sheet_order
            )
            
        return Response(status=status.HTTP_200_OK)

class ContactUsView(APIView):
    def post(self, request):
        sender_email = request.data.get('email')
        subject = request.data.get('subject')
        body = request.data.get('body')
        source = request.data.get('source', '').lower()  
        print("Source", source)

        if not sender_email or not subject or not body:
            return Response({"error": "Email, subject, and body are required"}, status=status.HTTP_400_BAD_REQUEST)

        # Determine recipient(s) based on source
        if source == "contact-us": 
            recipients = ['chris@redpalm.us', 'marisol@redpalm.us']  # Send to both
        else:  # Default case (including "contact")
            recipients = ['marisol@redpalm.us']  # Send only to Marisol

        try:
            # ✅ Using EmailMessage to allow reply_to
            email = EmailMessage(
                subject=subject,
                body=f"From: {sender_email}\n\n{body}",
                from_email=settings.EMAIL_HOST_USER,  # ✅ Ensure this is your SMTP-authenticated email
                to=recipients,
                reply_to=[sender_email]  # ✅ Allows replies to go to the sender
            )

            email.send(fail_silently=False)

            return Response({"message": "Email sent successfully"}, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
class PostPagination(PageNumberPagination):
    page_size = 10  # Default page size
    page_size_query_param = 'limit'  # Allow custom limit via query param
    max_page_size = 100

logger = logging.getLogger(__name__)

FTP_HOST = settings.FTP_HOST
FTP_USER = settings.FTP_USER
FTP_PASS = settings.FTP_PASS
FTP_PORT = settings.FTP_PORT
FTP_BASE_DIR = "public_html"

class SignupView(APIView):
    def post(self, request):
        data = request.data
        print("Received signup request:", data)

        # Validate required fields
        required_fields = ["email", "password", "full_name", "username"]
        if any(not data.get(field) for field in required_fields):
            return Response({"error": "All fields are required"}, status=status.HTTP_400_BAD_REQUEST)

        # Check if user already exists
        if Users.objects.filter(email=data['email']).exists():
            return Response({"error": "User with this email already exists"}, status=status.HTTP_400_BAD_REQUEST)

        if Users.objects.filter(username=data['username']).exists():
            return Response({"error": "User with this username already exists"}, status=status.HTTP_400_BAD_REQUEST)

        # Handle file upload if present
        profile_picture_url = None
        if 'profile_picture' in request.FILES:
            file = request.FILES['profile_picture']
            print("Uploading file:", file.name)

            file_name = self.get_consistent_file_name(file.name)
            profile_picture_url = self.upload_to_ftp(file, file_name)

            if not profile_picture_url:
                print("File upload failed!")
                return Response({"error": "File upload failed"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

            print("File uploaded successfully:", profile_picture_url)

        # Create a new user
        user = Users.objects.create(
            full_name=data['full_name'],
            email=data['email'],
            username=data['username'],
            password=make_password(data['password']),  # Hash the password
            role='user',
            status='real',
            userpic=profile_picture_url if profile_picture_url else '',  # Insert profile picture URL
        )
        user.save()

        # admins = Users.objects.filter(role='admin')
        # for admin in admins:
        #     Notification.objects.create(
        #         user=admin,
        #         content=f"New user signed up: {user.full_name}",
        #         type='login', 
        #         related_user=user
        #     )

        print("User created successfully:", user.username)
        return Response({"message": "User created successfully"}, status=status.HTTP_201_CREATED)

    def get_consistent_file_name(self, original_file_name):
        """Generate a consistent and unique file name based on the original file name."""
        base_name, extension = os.path.splitext(original_file_name)
        base_name = base_name.replace(' ', '_')[:50]  # Replace spaces and limit to 50 chars
        return f"{base_name}{extension.lower()}"

    def upload_to_ftp(self, file, file_name):
        try:
            print("🔄 Connecting to FTP server...")

        # Connect to FTP Server
            ftp = FTP()
            ftp.set_debuglevel(2)  # Enable debug logging
            ftp.connect(FTP_HOST, 21, timeout=10)
            ftp.login(FTP_USER, FTP_PASS)
            ftp.set_pasv(True)  # Enable Passive Mode
            print("✅ Connected and logged in to FTP server.")

        # Define the target folder (without leading slash)
            target_folder = "/upload_username/userpics/pictures"

        # Start from the root directory
            # ftp.cwd("/")
            # print(f"📂 Starting from root directory: /")

        # Split the target folder into parts
            path_parts = target_folder.split('/')
            current_path = ""

            # Ensure each directory in the path exists
            for part in path_parts:
                if not part:
                    continue  # Skip empty parts (e.g., from leading/trailing slashes)

                try:
                    ftp.cwd(part)  # Try moving into the directory
                    print(f"📂 Navigated to existing directory: {part}")
                except error_perm:
                    print(f"⚠️ Directory not found: {part}. Attempting to create...")
                    try:
                        ftp.mkd(part)  # Create the directory
                        ftp.cwd(part)  # Move into it
                        print(f"✅ Created and moved into: {part}")
                    except error_perm as e:
                        print(f"❌ Failed to create directory: {part}. Error: {e}")
                        if "550" in str(e):
                            print("🔒 Permission denied or directory already exists.")
                        raise Exception(f"Directory creation failed: {part}")

            # Upload the file into the correct directory
            file_bytes = BytesIO(file.read())
            file_bytes.seek(0)
            ftp.storbinary(f"STOR {file_name}", file_bytes)
            print(f"✅ File uploaded successfully: {file_name}")

            # Construct the public URL
            ftp_url = f"earncorecommunity.com/upload_username/userpics/pictures/{file_name}"
            print("🎉 File uploaded successfully at:", ftp_url)

            return ftp_url

        except Exception as e:
            print(f"❌ Error uploading file to FTP: {e}")
            return None

        finally:
            try:
                ftp.quit()
                print("🔌 FTP connection closed.")
            except:
                print("⚠️ FTP connection already closed.")

class UserUpdateView(APIView):
    def upload_to_ftp(self, file, file_name):
        try:
            print("🔄 Connecting to FTP server...")

            # Connect to FTP Server
            ftp = FTP()
            ftp.set_debuglevel(2)  # Enable debug logging
            ftp.connect(FTP_HOST, 21, timeout=10)
            ftp.login(FTP_USER, FTP_PASS)
            ftp.set_pasv(True)  # Enable Passive Mode
            print("✅ Connected and logged in to FTP server.")

            # Define the target folder
            target_folder = "/upload_username/userpics/pictures"
            path_parts = target_folder.split('/')

            # Ensure directory structure exists
            for part in path_parts:
                if not part:
                    continue
                try:
                    ftp.cwd(part)
                    print(f"📂 Navigated to existing directory: {part}")
                except error_perm:
                    print(f"⚠️ Directory not found: {part}. Creating...")
                    try:
                        ftp.mkd(part)
                        ftp.cwd(part)
                        print(f"✅ Created and moved into: {part}")
                    except error_perm as e:
                        print(f"❌ Failed to create directory: {part}. Error: {e}")
                        raise Exception(f"Directory creation failed: {part}")

            # Check if file already exists and delete it
            existing_files = ftp.nlst()
            if file_name in existing_files:
                ftp.delete(file_name)
                print(f"✅ Existing file {file_name} deleted before re-upload.")

            # Upload the file
            file_bytes = BytesIO(file.read())
            file_bytes.seek(0)
            ftp.storbinary(f"STOR {file_name}", file_bytes)
            print(f"✅ File uploaded successfully: {file_name}")

            # Construct the public URL
            ftp_url = f"earncorecommunity.com/upload_username/userpics/pictures/{file_name}"
            print("🎉 File uploaded successfully at:", ftp_url)

            return ftp_url

        except Exception as e:
            print(f"❌ Error uploading file to FTP: {e}")
            return None

        finally:
            try:
                ftp.quit()
                print("🔌 FTP connection closed.")
            except:
                print("⚠️ FTP connection already closed.")

    def delete_ftp_file(self, filename):
        """Deletes a file from the FTP server if it exists."""
        try:
            ftp = FTP()
            ftp.connect(FTP_HOST, 21, timeout=10)
            ftp.login(FTP_USER, FTP_PASS)
            ftp.cwd("/pictures")  # Navigate to the correct directory

            # Check if the file exists before attempting deletion
            files = ftp.nlst()
            if filename in files:
                ftp.delete(filename)
                print(f"✅ Deleted {filename} from FTP server.")
            else:
                print(f"❌ File {filename} not found in FTP directory.")

            ftp.quit()
        except Exception as e:
            print(f"❌ Failed to delete {filename}: {e}")

    def put(self, request, user_id):
        """Handles user updates, including profile picture updates via FTP."""
        user = get_object_or_404(Users, user_id=user_id)

        if "username" in request.data and request.data["username"] not in [None, ""]:
            user.username = request.data["username"].strip()

        if "email" in request.data:
            user.email = request.data["email"].strip() if request.data["email"].strip() else None

        if "phone_number" in request.data:
            user.phone_number = request.data["phone_number"].strip() if request.data["phone_number"].strip() else None


        # Handle Profile Picture Upload
        if 'userpic' in request.FILES:
            file = request.FILES['userpic']
        
            # Generate a consistent file name
            file_extension = os.path.splitext(file.name)[-1].lower()
            file_name = f"{user.username}_profile{file_extension}"

            # Delete existing file if exists
            if user.userpic:
                self.delete_ftp_file(os.path.basename(user.userpic))

            # Upload new file
            ftp_url = self.upload_to_ftp(file, file_name)
            if ftp_url:
                user.userpic = ftp_url  # Store new image URL

        # Handle Profile Picture Deletion
        if request.data.get("delete_userpic") == "true":
            if user.userpic:
                self.delete_ftp_file(os.path.basename(user.userpic))
            user.userpic = None  # Remove image reference from user

        user.save()
        serializer = UserSerializer(user)
        return Response(serializer.data, status=status.HTTP_200_OK)

class UsersListView(APIView):
    def get(self, request):
        users = Users.objects.all()  # Fetch all users from the database
        serializer = UserSerializer(users, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

class CourseListView(APIView):
    def get(self, request):
        courses = Course.objects.all()
        serializer = CourseSerializer(courses, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = CourseSerializer(data=request.data)
        if serializer.is_valid():
            course = serializer.save()
            return Response(CourseSerializer(course).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class CourseDetailView(APIView):
    def get(self, request, course_id):
        try:
            course = Course.objects.get(id=course_id)
            serializer = CourseSerializer(course)
            return Response(serializer.data)
        except Course.DoesNotExist:
            return Response({"error": "Course not found"}, status=status.HTTP_404_NOT_FOUND)

    def put(self, request, course_id):
        try:
            course = Course.objects.get(id=course_id)
            serializer = CourseSerializer(course, data=request.data)
            if serializer.is_valid():
                serializer.save()
                return Response(serializer.data)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        except Course.DoesNotExist:
            return Response({"error": "Course not found"}, status=status.HTTP_404_NOT_FOUND)

    def delete(self, request, course_id):
        try:
            course = Course.objects.get(id=course_id)
            course.delete()
            return Response(status=status.HTTP_204_NO_CONTENT)
        except Course.DoesNotExist:
            return Response({"error": "Course not found"}, status=status.HTTP_404_NOT_FOUND)

class ResourceListView(APIView):
    def get(self, request):
        # Fetch all resources from the database
        resources = Resource.objects.all()
        serializer = ResourceSerializer(resources, many=True)
        return Response(serializer.data)

    def post(self, request):
        # Create a new resource
        serializer = ResourceSerializer(data=request.data)
        if serializer.is_valid():
            resource = serializer.save()
            return Response(ResourceSerializer(resource).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class ResourceDetailView(APIView):
    def get(self, request, resource_id):
        try:
            # Fetch a specific resource by its ID
            resource = Resource.objects.get(id=resource_id)
            serializer = ResourceSerializer(resource)
            return Response(serializer.data)
        except Resource.DoesNotExist:
            return Response(status=status.HTTP_404_NOT_FOUND)

    def put(self, request, resource_id):
        try:
            # Update a specific resource (all fields)
            resource = Resource.objects.get(id=resource_id)
            serializer = ResourceSerializer(resource, data=request.data, partial=False)
            if serializer.is_valid():
                serializer.save()
                return Response(serializer.data)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        except Resource.DoesNotExist:
            return Response({"error": "Resource not found"}, status=status.HTTP_404_NOT_FOUND)

    def patch(self, request, resource_id):
        try:
            # Partially update a specific resource
            resource = Resource.objects.get(id=resource_id)
            serializer = ResourceSerializer(resource, data=request.data, partial=True)
            if serializer.is_valid():
                serializer.save()
                return Response(serializer.data)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        except Resource.DoesNotExist:
            return Response({"error": "Resource not found"}, status=status.HTTP_404_NOT_FOUND)

    def delete(self, request, resource_id):
        try:
            # Delete a resource
            resource = Resource.objects.get(id=resource_id)
            resource.delete()
            return Response(status=status.HTTP_204_NO_CONTENT)
        except Resource.DoesNotExist:
            return Response({"error": "Resource not found"}, status=status.HTTP_404_NOT_FOUND)

class CommunityListView(APIView):
    def get(self, request):
        communities = Communities.objects.all()  # Get all communities
        serializer = CommunitiesSerializer(communities, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = CommunitiesSerializer(data=request.data)
        if serializer.is_valid():
            community = serializer.save()  # Save the new community
            return Response(CommunitiesSerializer(community).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class CommunityDetailView(APIView):
    def get(self, request, pk):
        try:
            community = Communities.objects.get(pk=pk)
            serializer = CommunitiesSerializer(community)
            return Response(serializer.data)
        except Community.DoesNotExist:
            return Response(status=status.HTTP_404_NOT_FOUND)

    def put(self, request, community_id):
        try:
            community = Communities.objects.get(id=community_id)
            serializer = CommunitiesSerializer(community, data=request.data, partial=False)
            if serializer.is_valid():
                serializer.save()
                return Response(serializer.data)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        except Communities.DoesNotExist:
            return Response({"error": "Community not found"}, status=status.HTTP_404_NOT_FOUND)

    def patch(self, request, community_id):
        try:
            community = Communities.objects.get(id=community_id)
            serializer = CommunitiesSerializer(community, data=request.data, partial=True)
            if serializer.is_valid():
                serializer.save()
                return Response(serializer.data)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        except Communities.DoesNotExist:
            return Response({"error": "Community not found"}, status=status.HTTP_404_NOT_FOUND)

    def delete(self, request, community_id):
        try:
            community = Communities.objects.get(id=community_id)
            community.delete()
            return Response(status=status.HTTP_204_NO_CONTENT)
        except Community.DoesNotExist:
            return Response({"error": "Community not found"}, status=status.HTTP_404_NOT_FOUND)

class LoginView(APIView):
    def post(self, request):
        data = request.data
        email = data.get('email')
        password = data.get('password')

        if not email or not password:
            return Response({"error": "Email and password are required"}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            user = Users.objects.get(email=email)
            if check_password(password, user.password):
                # Create notification if user is "real"
                # if user.status == 'real':
                #     admins = Users.objects.filter(role='admin')
                #     for admin in admins:
                #         Notification.objects.create(
                #             user=admin,
                #             content=f"Real person signed in: {user.full_name}",
                #             type='login'
                #         )
                
                return Response({
                    "message": "Login successful",
                    "id": user.user_id,
                    "role": user.role,
                    "full_name": user.full_name,
                    "email": user.email,
                    "username": user.username,
                    "status": user.status,
                    "userpic": user.userpic if user.userpic else ''
                }, status=status.HTTP_200_OK)
            else:
                return Response({"error": "Invalid password"}, status=status.HTTP_401_UNAUTHORIZED)
        except Users.DoesNotExist:
            return Response({"error": "User with this email not Exists"}, status=status.HTTP_404_NOT_FOUND)
        
class ResetPasswordView(APIView):
    def post(self, request):
        email = request.data.get('email')
        new_password = request.data.get('new_password')
        confirm_password = request.data.get('confirm_password')

        # Validate password match
        if new_password != confirm_password:
            return Response({"error": "Passwords do not match."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            # Check if the email exists
            user = Users.objects.get(email=email)

            # Update the user's password
            user.password = make_password(new_password)  # Hash the new password
            user.save()

            return Response({"message": "Your password has been successfully reset."}, status=status.HTTP_200_OK)
        except Users.DoesNotExist:
            return Response({"error": "No user found with this email."}, status=status.HTTP_404_NOT_FOUND)

from django.db.models import OuterRef, Subquery, Count  # Moved to top
from django.db.models.functions import Lower
class PostListView(APIView):
    def get(self, request):
        community_name = request.query_params.get('community', None)
        filter_type = request.query_params.get('filter', 'Latest')  # Default to 'Latest'
        page = request.query_params.get('page', 1)
        paginator = PostPagination()

        # Build base queryset with minimal joins
        base_query = Post.objects.select_related('user', 'community')

        # Apply community filter if specified
        if community_name:
            base_query = base_query.filter(community__community_name__iexact=community_name)

        # Apply different ordering based on filter type
        if filter_type == 'Latest':
            base_query = base_query.order_by('-created_at', '-post_id')
        elif filter_type == 'New Activity':
            base_query = base_query.order_by('-created_at', '-post_id')
        elif filter_type == 'Oldest':
            base_query = base_query.order_by('created_at', 'post_id')
        elif filter_type == 'Popular':
            base_query = base_query.annotate(
                comment_count=Count('comments', distinct=True)
            ).order_by('-comment_count', '-created_at')
        elif filter_type == 'Likes':
            base_query = base_query.annotate(
                like_count=Count('likes', distinct=True)
            ).order_by('-like_count', '-created_at')
        elif filter_type == 'Alphabetical':
            base_query = base_query.order_by(Lower('post_title'))

        if not base_query.exists():
            return Response({"error": "No posts available"}, status=status.HTTP_404_NOT_FOUND)

        # Optimize annotations with subqueries for better performance
        comments_count = Comment.objects.filter(
            post=OuterRef('pk')
        ).values('post').annotate(
            count=Count('comment_id')
        ).values('count')

        likes_count = Like.objects.filter(
            post=OuterRef('pk'),
            comment__isnull=True
        ).values('post').annotate(
            count=Count('like_id')
        ).values('count')

        # Optimize the query with specific annotations and selections
        posts = base_query.annotate(
            no_of_comments=Subquery(comments_count, output_field=models.IntegerField()),
            no_of_likes=Subquery(likes_count, output_field=models.IntegerField())
        ).filter(
            models.Q(no_of_comments__gt=0) | 
            models.Q(no_of_likes__gt=0)
        ).only(
            'post_id', 'post_title', 'content', 'status', 'created_at',
            'user__user_id', 'user__username', 'user__userpic',
            'community__community_id', 'community__community_name'
        ).distinct()

        # Paginate results
        paginated_posts = paginator.paginate_queryset(posts, request)

        # Prepare response data
        post_data = [{
            "post_id": post.post_id,
            "user": {
                "user_id": post.user.user_id,
                "username": post.user.username,
                "userpic": post.user.userpic
            },
            "community": {
                "community_id": post.community.community_id,
                "community_name": post.community.community_name
            },
            "post_title": post.post_title,
            "content": post.content,
            "status": post.status,
            "no_of_comments": post.no_of_comments or 0,
            "no_of_likes": post.no_of_likes or 0,
            "created_at": post.created_at.date()
        } for post in paginated_posts]

        return paginator.get_paginated_response(post_data)

class CommentListView(APIView):
    def get(self, request, post_id):
        # Fetch all comments for the given post_id
        comments = Comment.objects.filter(post_id=post_id).select_related('user').order_by('-created_at')

        if not comments.exists():
            return Response({"error": "No comments available"}, status=status.HTTP_404_NOT_FOUND)

        # Fetch the number of likes for each comment
        comment_likes = Like.objects.filter(comment_id__in=comments.values_list('comment_id', flat=True)) \
                                    .values('comment_id') \
                                    .annotate(no_of_likes=Count('comment_id'))

        # Create a dictionary to store the number of likes for each comment
        likes_dict = {like['comment_id']: like['no_of_likes'] for like in comment_likes}

        # Build a nested structure for comments and replies
        comment_map = {}  # Stores all comments by their ID
        top_level_comments = []  # Stores top-level comments (no parent)
        def extract_comment_content(content):
            if isinstance(content, dict):  # If content is a dict, extract its value
                return list(content.values())[0]  
            return content  # Otherwise, return as-is

        for comment in comments:
            no_of_likes = likes_dict.get(comment.comment_id, 0)
            serialized_comment = {
                "comment_id": comment.comment_id,
                "username": comment.user.username,
                "user_id": comment.user.user_id,
                "avatar": comment.user.userpic,  # User profile picture
                "content": extract_comment_content(comment.content),
                "status": comment.status,
                "timestamp": comment.created_at.date(),
                "no_of_likes": likes_dict.get(comment.comment_id, 0),
                "replies": [],  # Initialize an empty list for replies
            }
            
            # Add the comment to the map
            comment_map[comment.comment_id] = serialized_comment

            if comment.parent_comment_id:
                # If it's a reply, add it to its parent's replies list
                parent_comment = comment_map.get(comment.parent_comment_id)
                if parent_comment:
                    parent_comment["replies"].append(serialized_comment)
            else:
                # If it's a top-level comment, add it to the top-level list
                top_level_comments.append(serialized_comment)

        return Response(top_level_comments)
        
class PostDetailView(RetrieveAPIView):
    queryset = Post.objects.all()
    serializer_class = PostSerializer
    
    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        
        # Get comment count
        comments_count = Comment.objects.filter(
            post=instance
        ).aggregate(count=Count('comment_id'))['count'] or 0
        
        # Get like count
        likes_count = Like.objects.filter(
            post=instance,
            comment__isnull=True
        ).aggregate(count=Count('like_id'))['count'] or 0
        
        serializer = self.get_serializer(instance)
        data = serializer.data
        data['no_of_comments'] = comments_count
        data['no_of_likes'] = likes_count
        
        return Response(data)

class LikeListView(APIView):
    def get(self, request, post_id=None, comment_id=None):
        # Ensure at least one parameter is provided
        if not post_id and not comment_id:
            return Response({"error": "post_id or comment_id must be provided"}, status=status.HTTP_400_BAD_REQUEST)

        # Fetch likes based on post_id or comment_id
        if post_id:
            # Only count likes **directly on posts** (ignore likes on comments)
            likes = Like.objects.filter(post_id=post_id, comment_id__isnull=True).select_related('user')
        elif comment_id:
            # Count likes **on comments**
            likes = Like.objects.filter(comment_id=comment_id).select_related('user')

        if not likes.exists():
            return Response({"error": "No likes available"}, status=status.HTTP_404_NOT_FOUND)

        # Serialize like data with user information
        serialized_likes = [
            {
                "like_id": like.like_id,
                "user": {
                    "user_id": like.user.user_id,
                    "username": like.user.username,
                    "userpic": like.user.userpic
                },
                "status": like.status,
                "timestamp": like.created_at.date()  # Like timestamp
            }
            for like in likes
        ]

        return Response(serialized_likes)

class LikePost(APIView):
    def post(self, request, post_id):
        print(f"Received URL: {request.path}") 
        print(f"Received post_id: {post_id}")
        user_id = request.data.get('userID')
        user_role = request.data.get('role')
        
        print(f"Received user_id: {user_id}")
        print(f"Received user_role: {user_role}")
        # Validate user input
        if not user_id or not user_role:
            return JsonResponse({"message": "User ID and role are required."}, status=400)

        try:
            user = Users.objects.get(user_id=user_id)
            print(f"User found: {user}") 
        except User.DoesNotExist:
            return JsonResponse({"message": "User not found."}, status=404)
        print(f"User.ROle: {user.role}")
        # if user.role != user_role:
        #     print(f"role mismathc: {post_id}") 
        #     return JsonResponse({"message": "Role mismatch."}, status=403)

        try:
            post = Post.objects.get(post_id=post_id)
        except Post.DoesNotExist:
            return JsonResponse({"message": "Post not found."}, status=404)

        like = Like.objects.filter(post=post, user=user)

        if like.exists():
            # Unlike the post if already liked
            like.delete()
            total_likes = Like.objects.filter(post=post, comment__isnull=True).count()
            return JsonResponse({
                "message": "Post unliked successfully!",
                "no_of_likes": total_likes
            }, status=200)
        # Create a like entry
        like_status = 'fake' if user.status == 'fake' else 'real'  # Conditional status
        like = Like.objects.create(user=user, post=post, status=like_status)
        # like = Like.objects.create(user=user, post=post, status='real')
        return JsonResponse({"message": "Post liked successfully!"}, status=201)

class AddCommentView(APIView):
    def post(self, request):
        post_id = request.data.get('post_id')
        user_id = request.data.get('user_id')
        selected_user_id = request.data.get('selected_user_id') 
        content = request.data.get('content')
        parent_comment_id = request.data.get('parent_comment_id')  # Optional for replies

        if not post_id or not user_id or not content:
            return Response({"error": "All fields are required"}, status=status.HTTP_400_BAD_REQUEST)

        # 🔹 Ensure `content` is a string
        if isinstance(content, dict):
            content = list(content.values())[0]  # Extract first value

        try:
            post = Post.objects.get(post_id=post_id)
            user = Users.objects.get(user_id=user_id)
        except Post.DoesNotExist:
            return Response({"error": "Post/user not found"}, status=status.HTTP_404_NOT_FOUND)

        parent_comment = None
        if parent_comment_id:
            try:
                parent_comment = Comment.objects.get(comment_id=parent_comment_id, post=post)
            except Comment.DoesNotExist:
                return Response({"error": "Parent comment not found"}, status=status.HTTP_404_NOT_FOUND)

        comment_status = 'fake' if user.status == 'fake' else 'real'

        # Create a new comment
        comment = Comment.objects.create(
            post=post,
            user=user,
            content=content,  # ✅ Ensured content is a string
            parent_comment=parent_comment,
            status=comment_status
        )
        
        # Return the created comment
        comment_data = {
            "comment_id": comment.comment_id,
            "username": user.username,
            "content": comment.content,
            "timestamp": comment.created_at.date(),
            "status": comment.status,
            "parent_comment_id": parent_comment.comment_id if parent_comment else None,
        }

        return Response({"message": "Comment added successfully", "comment": comment_data}, status=status.HTTP_201_CREATED)

class LikeComment(APIView):
    def post(self, request, post_id, comment_id):
        user_id = request.data.get('userID')
        user_role = request.data.get('role')

        if not user_id or not user_role:
            return JsonResponse({"message": "User ID and role are required."}, status=400)

        try:
            user = Users.objects.get(user_id=user_id)
        except Users.DoesNotExist:
            return JsonResponse({"message": "User not found."}, status=404)

        if user.role != user_role:
            return JsonResponse({"message": "Role mismatch."}, status=403)

        try:
            post = Post.objects.get(post_id=post_id)
        except Post.DoesNotExist:
            return JsonResponse({"message": "Post not found."}, status=404)

        try:
            comment = Comment.objects.get(comment_id=comment_id, post=post)
        except Comment.DoesNotExist:
            return JsonResponse({"message": "Comment not found."}, status=404)

        # Check if the user has already liked the comment
        if Like.objects.filter(post=post, comment=comment, user=user).exists():
            # If already liked, unlike the comment
            Like.objects.filter(post=post, comment=comment, user=user).delete()

            # Dynamically calculate the number of likes
            total_likes = Like.objects.filter(post=post, comment=comment).count()

            return JsonResponse({
                "message": "Comment unliked successfully!",
                "no_of_likes": total_likes
            }, status=200)

        # Otherwise, like the comment
        like_status = 'fake' if user.status == 'fake' else 'real'
        like = Like.objects.create(user=user, post=post, comment=comment, status=like_status)
        Like.objects.create(user=user, post=post, comment=comment, status='real')

        # Dynamically calculate the number of likes
        total_likes = Like.objects.filter(post=post, comment=comment).count()

        return JsonResponse({
            "message": "Comment liked successfully!",
            "no_of_likes": total_likes
        }, status=201)

class PostCreateView(APIView):
    def post(self, request):
        # Extract data from the request
        user_id = request.data.get('user')
        community_id = request.data.get('community')
        post_title = request.data.get('post_title')
        content = request.data.get('content')

        # Validate required fields
        if not user_id or not community_id or not post_title or not content:
            return Response(
                {"error": "All fields (user, community, post_title, content) are required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Fetch the user and community
        try:
            user = Users.objects.get(user_id=user_id)
        except Users.DoesNotExist:
            return Response({"error": "User not found."}, status=status.HTTP_404_NOT_FOUND)

        try:
            community = Community.objects.get(community_id=community_id)
        except Community.DoesNotExist:
            return Response({"error": "Community not found."}, status=status.HTTP_404_NOT_FOUND)

        # Set the status based on the user's role
        status_value = 'fake' if user.status == 'fake' else 'real'

        # Create the post
        post = Post.objects.create(
            user=user,
            community=community,
            post_title=post_title,
            content=content,
            status=status_value
        )

        # Serialize and return the created post
        serializer = PostSerializer(post)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

class DeleteCommentView(APIView):
    def delete(self, request, comment_id):
        user_id = request.data.get('user_id')

        if not user_id:
            return Response({"error": "User ID is required"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            user = Users.objects.get(user_id=user_id)
        except Users.DoesNotExist:
            return Response({"error": "User not found"}, status=status.HTTP_404_NOT_FOUND)

        try:
            comment = Comment.objects.get(comment_id=comment_id)
        except Comment.DoesNotExist:
            return Response({"error": "Comment not found"}, status=status.HTTP_404_NOT_FOUND)

        # Ensure that only the comment author can delete it
        if comment.user != user:
            return Response({"error": "You are not authorized to delete this comment"}, status=status.HTTP_403_FORBIDDEN)

        comment.delete()
        return Response({"message": "Comment deleted successfully"}, status=status.HTTP_200_OK)

class FakeUsersListView(APIView):
    """Retrieve a list of fake users (admin only)."""

    def get(self, request):
        user_id = request.query_params.get('user_id')
        role = request.query_params.get('role')

        # Validate required parameters
        if not user_id or not role:
            return Response({"error": "user_id and role are required"}, status=status.HTTP_400_BAD_REQUEST)

        # Check if the user is an admin with efficient query
        is_admin = Users.objects.filter(
            user_id=user_id, 
            role='admin'
        ).exists()

        if not is_admin:
            return Response({"error": "Permission denied"}, status=status.HTTP_403_FORBIDDEN)

        # Fetch only necessary fields using values()
        fake_users = Users.objects.filter(
            status='fake'
        ).only('user_id', 'username', 'userpic').values(
            'user_id', 'username', 'userpic'
        )

        return Response(fake_users, status=status.HTTP_200_OK)

class NotificationListView(APIView):
    def get(self, request):
        user_id = request.GET.get('user_id')

        if not user_id:
            return Response({"error": "User ID is required"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            user = Users.objects.get(user_id=user_id)
            if user.role != 'admin':
                return Response({"error": "Permission denied"}, status=status.HTTP_403_FORBIDDEN)
        except Users.DoesNotExist:
            return Response({"error": "User not found"}, status=status.HTTP_404_NOT_FOUND)
        five_days_ago = timezone.now() - timedelta(days=5)
        # Fetch only notifications from REAL posts/comments
        notifications = Notification.objects.filter(
            user=user,
            read=False,
            created_at__gte=five_days_ago
        ).filter(
            (Q(post__status="real") & Q(type="post")) | 
            (Q(comment__status="real") & Q(type="comment")) |
            Q(type="login") |
            Q(type="fake_message")
        ).order_by('-created_at')

        serializer = NotificationSerializer(notifications, many=True)
        return Response(serializer.data)


class NotificationUpdateView(APIView): # Notification update
    def put(self, request, notification_id):
        try:
            notification = Notification.objects.get(pk=notification_id)
        except Notification.DoesNotExist:
            return Response({"detail": "Notification not found."}, status=status.HTTP_404_NOT_FOUND)

        notification.read = True
        notification.save()
        serializer = NotificationSerializer(notification)
        return Response(serializer.data, status=status.HTTP_200_OK)