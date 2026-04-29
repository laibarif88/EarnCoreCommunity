from rest_framework import serializers
from .models import Post, Comment, Users,Notification, Community, Like, Communities, Resource, Course
from .models import Course, CourseKeyPoint, CourseStep, StepVideo, ResourceSheet
from .models import ChatMessage,ChatRoom

class NotificationSerializer(serializers.ModelSerializer):
    post_id = serializers.SerializerMethodField()
    comment_id = serializers.SerializerMethodField()
    post_title = serializers.SerializerMethodField()
    comment_content = serializers.SerializerMethodField()
    post_author = serializers.SerializerMethodField()
    comment_author = serializers.SerializerMethodField()
    related_user_id = serializers.SerializerMethodField()

    class Meta:
        model = Notification
        fields = [
            'id', 'user', 'content', 'post', 'comment', 
            'post_id', 'comment_id', 'post_title', 
            'comment_content', 'created_at', 'read', 'type',
            'post_author', 'comment_author', 'related_user_id', 'room_name'
        ]
        read_only_fields = ('created_at',)
    
    def get_related_user_id(self, obj):
        return obj.related_user.user_id if obj.related_user else None

    def get_post_author(self, obj):
        if obj.post:
            return obj.post.user.full_name
        elif obj.comment and obj.comment.post:
            return obj.comment.post.user.full_name
        return None

    def get_comment_author(self, obj):
        if obj.comment:
            return obj.comment.user.full_name
        return None

    def get_post_id(self, obj):
        """Return post_id from post or from related comment's post."""
        if obj.type == 'login':
            return None
        if obj.post:
            return obj.post.post_id
        elif obj.comment and obj.comment.post:
            return obj.comment.post.post_id
        return None

    def get_comment_id(self, obj):
        """Return comment_id."""
        return obj.comment.comment_id if obj.comment else None

    def get_post_title(self, obj):
        """Return post title from post or comment's post."""
        if obj.type == 'login':
            return None
        if obj.post:
            return obj.post.post_title
        elif obj.comment and obj.comment.post:
            return obj.comment.post.post_title
        return None

    def get_comment_content(self, obj):
        """Return comment content."""
        if obj.type == 'login':
            return None
        return obj.comment.content if obj.comment else None

class UserSerializer(serializers.ModelSerializer):
    created_at = serializers.DateTimeField(format="%Y-%m-%d %H:%M:%S")
    class Meta:
        model = Users
        fields = ['user_id', 'username', 'userpic', 'email','password','role','status','full_name','created_at','phone_number']


class CommunitySerializer(serializers.ModelSerializer):
    class Meta:
        model = Community
        fields = ['community_id', 'community_name']


class PostSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    community = CommunitySerializer(read_only=True)
    no_of_comments = serializers.IntegerField(read_only=True)
    no_of_likes = serializers.IntegerField(read_only=True)
    status = serializers.CharField() 

    class Meta:
        model = Post
        fields = ['post_id', 'user', 'community', 'post_title', 'content', 'no_of_comments', 'no_of_likes', 'status', 'created_at']

class CommentSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    user_id = serializers.IntegerField(source='user.user_id', read_only=True)
    status = serializers.CharField(read_only=True)

    class Meta:
        model = Comment
        fields = ['comment_id', 'post', 'user','user_id', 'content', 'created_at', 'status']

class CommunitiesSerializer(serializers.ModelSerializer):
    class Meta:
        model = Communities
        fields = ['id', 'label', 'icon_name', 'icon_color', 'members_count','keyword']

class ResourceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Resource
        fields = ['id', 'label', 'icon_name', 'icon_color']

class CourseSerializer(serializers.ModelSerializer):
    class Meta:
        model = Course
        fields = ['id', 'label', 'icon_name', 'icon_color', 'created_at', 'updated_at']

class StepVideoSerializer(serializers.ModelSerializer):
    class Meta:
        model = StepVideo
        fields = ['title', 'url', 'order']

class CourseStepSerializer(serializers.ModelSerializer):
    videos = StepVideoSerializer(many=True)
    
    class Meta:
        model = CourseStep
        fields = ['title', 'description', 'order', 'videos']

class CourseKeyPointSerializer(serializers.ModelSerializer):
    class Meta:
        model = CourseKeyPoint
        fields = ['text', 'order']

class ResourceSheetSerializer(serializers.ModelSerializer):
    class Meta:
        model = ResourceSheet
        fields = ['title', 'url', 'order']

class CourseSerializer(serializers.ModelSerializer):
    key_points = CourseKeyPointSerializer(many=True, read_only=True)
    steps = CourseStepSerializer(many=True, read_only=True)
    resource_sheets = ResourceSheetSerializer(many=True, read_only=True)
    
    class Meta:
        model = Course
        fields = ['id', 'label', 'icon_name', 'icon_color', 'description', 
                'subtitle', 'key_points', 'steps', 'resource_sheets', 'status']
    
    def update(self, instance, validated_data):
        # Update simple fields
        instance.label = validated_data.get('label', instance.label)
        instance.icon_name = validated_data.get('icon_name', instance.icon_name)
        instance.icon_color = validated_data.get('icon_color', instance.icon_color)
        instance.description = validated_data.get('description', instance.description)
        instance.subtitle = validated_data.get('subtitle', instance.subtitle)
        instance.status = validated_data.get('status', instance.status)
        instance.save()
        return instance

class CourseCreateSerializer(serializers.ModelSerializer):
    key_points = serializers.ListField(
        child=serializers.DictField(child=serializers.CharField()),
        write_only=True
    )
    steps = serializers.ListField(
        child=serializers.DictField(),
        write_only=True
    )
    resource_sheets = serializers.ListField(
        child=serializers.DictField(),
        write_only=True,
        required=False
    )

    class Meta:
        model = Course
        fields = ['label', 'icon_name', 'icon_color', 'description', 
                'subtitle', 'key_points', 'steps', 'resource_sheets']
    
    def create(self, validated_data):
        key_points_data = validated_data.pop('key_points')
        steps_data = validated_data.pop('steps')
        resource_sheets_data = validated_data.pop('resource_sheets', [])
        
        course = Course.objects.create(**validated_data)
        
        # Create key points
        for i, point_data in enumerate(key_points_data):
            CourseKeyPoint.objects.create(
                course=course,
                text=point_data['text'],
                order=i
            )
        
        # Create steps and videos
        for step_order, step_data in enumerate(steps_data):
            step = CourseStep.objects.create(
                course=course,
                title=step_data['title'],
                description=step_data['description'],
                order=step_order
            )
            
            for video_order, video_data in enumerate(step_data['videos']):
                StepVideo.objects.create(
                    step=step,
                    title=video_data['title'],
                    url=video_data['url'],
                    order=video_order
                )
        
        # Create resource sheets
        for sheet_order, sheet_data in enumerate(resource_sheets_data):
            ResourceSheet.objects.create(
                course=course,
                title=sheet_data['title'],
                url=sheet_data['url'],
                order=sheet_order
            )
        
        return course

class ChatRoomSerializer(serializers.ModelSerializer):
    other_user = serializers.SerializerMethodField()
    last_message = serializers.SerializerMethodField()
    unread_count = serializers.SerializerMethodField()
    requires_admin_attention = serializers.SerializerMethodField()
    
    class Meta:
        model = ChatRoom
        fields = ['room_name', 'other_user', 'last_message', 'unread_count', 'created_at', 'requires_admin_attention']
    
    def get_requires_admin_attention(self, obj):
        # Check if this chat has unread messages needing admin attention
        return obj.messages.filter(
            requires_admin_attention=True,
            is_read=False
        ).exists()
    
    def get_other_user(self, obj):
        request = self.context.get('request')
        current_user_id = request.query_params.get('user_id') if request else None
        
        if not current_user_id:
            return None
        
        if obj.user1.user_id == int(current_user_id):
            return UserSerializer(obj.user2).data
        else:
            return UserSerializer(obj.user1).data
    
    def get_last_message(self, obj):
        last_message = obj.messages.last()
        if last_message:
            return {
                'content': last_message.content,
                'timestamp': last_message.timestamp,
                'sender_id': last_message.sender.user_id
            }
        return None
    
    def get_unread_count(self, obj):
        request = self.context.get('request')
        current_user_id = request.query_params.get('user_id') if request else None
        
        if not current_user_id:
            return 0
        
        return obj.messages.filter(receiver__user_id=current_user_id, is_read=False).count()

class ChatMessageSerializer(serializers.ModelSerializer):
    sender = UserSerializer(read_only=True)
    receiver = UserSerializer(read_only=True)
    requires_admin_attention = serializers.BooleanField(read_only=True)
    
    class Meta:
        model = ChatMessage
        fields = ['id', 'sender', 'receiver', 'content', 'timestamp', 'is_read',  'is_admin_reply', 'requires_admin_attention']