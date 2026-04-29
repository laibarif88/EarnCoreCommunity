from django.db import models
from django.db.models.signals import post_save
from django.dispatch import receiver

class Users(models.Model):
    user_id = models.AutoField(primary_key=True)
    username = models.CharField(max_length=255, unique=True)
    userpic = models.URLField(blank=True, null=True)
    phone_number = models.CharField(max_length=20, blank=True, null=True)
    email = models.EmailField(unique=True, null=True)
    full_name = models.CharField(max_length=255, default='name')
    password = models.CharField(max_length=255,default= '1234')
    status= models.CharField(max_length=255, default='fake')
    role = models.CharField(max_length=50, default='user')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'users'
    def __str__(self):
        return self.email


class Community(models.Model):
    community_id = models.AutoField(primary_key=True)
    community_name = models.CharField(max_length=255, unique=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'communities'


class Post(models.Model):
    post_id = models.AutoField(primary_key=True)
    user = models.ForeignKey(Users, on_delete=models.CASCADE, related_name='posts')
    community = models.ForeignKey(Community, on_delete=models.CASCADE, related_name='posts')
    post_title = models.CharField(max_length=255)
    content = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    status= models.CharField(max_length=255, default='fake')

    class Meta:
        db_table = 'posts'
        indexes = [
            models.Index(fields=['-created_at']),
        ]


class Comment(models.Model):
    comment_id = models.AutoField(primary_key=True)
    post = models.ForeignKey(Post, on_delete=models.CASCADE, related_name='comments')
    user = models.ForeignKey(Users, on_delete=models.CASCADE, related_name='comments')
    parent_comment = models.ForeignKey('self', null=True, blank=True,related_name='replies', on_delete=models.CASCADE)
    content = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    status= models.CharField(max_length=255, default='fake')

    class Meta:
        db_table = 'comments'
        indexes = [
            models.Index(fields=['post', 'status']),
        ]


class Like(models.Model):
    like_id = models.AutoField(primary_key=True)
    post = models.ForeignKey(Post, on_delete=models.CASCADE, related_name='likes', null=True, blank=True)
    comment = models.ForeignKey(Comment, on_delete=models.CASCADE, related_name='likes', null=True, blank=True)
    user = models.ForeignKey(Users, on_delete=models.CASCADE, related_name='likes')
    created_at = models.DateTimeField(auto_now_add=True)
    status= models.CharField(max_length=255, default='fake')

    class Meta:
        db_table = 'Likes'
        indexes = [
            models.Index(fields=['post', 'comment', 'status']),
        ]

class Communities(models.Model):
    label = models.CharField(max_length=255)  # Community name (e.g., "Entrepreneurs")
    icon_name = models.CharField(max_length=50, default='default_icon')  # Icon name (e.g., "business")
    icon_color = models.CharField(max_length=7)  # Color hex code (e.g., "#2c3e50")
    members_count = models.CharField(max_length=20)  # Members count (e.g., "4.2M members")
    keyword= models.CharField(max_length=255, default='default_keyword')
    def __str__(self):
        return self.label
    class Meta:
        db_table = 'Community'

class Resource(models.Model):
    label = models.CharField(max_length=100)
    icon_name = models.CharField(max_length=50)
    icon_color = models.CharField(max_length=20)

    class Meta:
        db_table = 'Resource'

# class Course(models.Model):
#     label = models.CharField(max_length=255)
#     icon_name = models.CharField(max_length=255)
#     icon_color = models.CharField(max_length=7)  # Store color in HEX format
#     created_at = models.DateTimeField(auto_now_add=True)
#     updated_at = models.DateTimeField(auto_now=True)

#     def __str__(self):
#         return self.label
#     class Meta:
#         db_table = 'Course'

class Notification(models.Model):
    user = models.ForeignKey(Users, on_delete=models.CASCADE, related_name='notifications')  # Admin user
    content = models.CharField(max_length=255)
    post = models.ForeignKey(Post, on_delete=models.CASCADE, null=True, blank=True)  # Optional link to Post
    comment = models.ForeignKey(Comment, on_delete=models.CASCADE, null=True, blank=True)  # Optional link to Comment
    created_at = models.DateTimeField(auto_now_add=True)
    related_user = models.ForeignKey(Users, on_delete=models.CASCADE, null=True, blank=True, related_name='related_notifications')  # Add this field
    read = models.BooleanField(default=False)  # Track if the notification has been read
    type = models.CharField(max_length=20, choices=[('post', 'Post'), ('comment', 'Comment'), ('login', 'Login')]) # Type of notification
    room_name = models.CharField(max_length=100, null=True, blank=True)
    
    def __str__(self):
        return self.content
    class Meta:
        db_table = 'Notification'

# Signals for creating notifications
@receiver(post_save, sender=Post)
def new_post_notification(sender, instance, created, **kwargs):
    if created and instance.status == 'real':  # Only notify for real posts
        admins = Users.objects.filter(role='admin')  # Get all admins
        for admin in admins:
            Notification.objects.create(
                user=admin,  # The admin to be notified
                content=f"New post created: {instance.post_title}", # Use post_title
                post=instance,  # Link to the post (optional)
                type='post'  # Indicate the type of notification
            )

@receiver(post_save, sender=Comment)
def new_comment_notification(sender, instance, created, **kwargs):
    if created and instance.status == 'real':  # Only notify for real comments
        admins = Users.objects.filter(role='admin')
        for admin in admins:
            Notification.objects.create(
                user=admin,
                content=f"New comment on post: {instance.post.post_title}", # Use post_title
                comment=instance,  
                type='comment'
            )
@receiver(post_save, sender=Users)
def user_login_notification(sender, instance, created, **kwargs):
    if not created and instance.status == 'real':
        admins = Users.objects.filter(role='admin')
        for admin in admins:
            Notification.objects.create(
                user=admin,
                content=f"New user signed up: {instance.full_name}",
                type='login',
                related_user=instance
            )

class Course(models.Model):
    id = models.AutoField(primary_key=True)
    label = models.CharField(max_length=255)
    icon_name = models.CharField(max_length=255, default='default_icon')
    icon_color = models.CharField(max_length=7, default='#2c3e50')
    description = models.TextField(default='Course description')
    subtitle = models.CharField(max_length=255, default='Course subtitle')
    created_by = models.ForeignKey(
        Users, 
        on_delete=models.SET_NULL, 
        null=True, 
        blank=True,
        related_name='courses_created'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    status = models.CharField(max_length=20, default='inactive')

    class Meta:
        db_table = 'Course'

class CourseKeyPoint(models.Model):
    course = models.ForeignKey(
        Course, 
        on_delete=models.CASCADE,
        related_name='key_points',
        db_column='course_id'  # Explicit column name
    )
    text = models.CharField(max_length=300)
    order = models.PositiveIntegerField(default=0)
    
    class Meta:
        db_table = 'CourseKeyPoint'
        ordering = ['order']

class CourseStep(models.Model):
    course = models.ForeignKey(
        Course, 
        on_delete=models.CASCADE,
        related_name='steps',
        db_column='course_id'  # Explicit column name
    )
    title = models.CharField(max_length=200)
    description = models.TextField()
    order = models.PositiveIntegerField(default=0)
    
    class Meta:
        db_table = 'CourseStep'
        ordering = ['order']

class StepVideo(models.Model):
    step = models.ForeignKey(
        CourseStep, 
        on_delete=models.CASCADE,
        related_name='videos',
        db_column='step_id'  # Explicit column name
    )
    title = models.CharField(max_length=200)
    url = models.URLField()
    order = models.PositiveIntegerField(default=0)
    
    class Meta:
        db_table = 'StepVideo'
        ordering = ['order']

class ResourceSheet(models.Model):
    course = models.ForeignKey(
        Course, 
        on_delete=models.CASCADE,
        related_name='resource_sheets',
        db_column='course_id'
    )
    title = models.CharField(max_length=200)
    url = models.URLField()
    order = models.PositiveIntegerField(default=0)  # Added order field
    
    class Meta:
        db_table = 'ResourceSheet'
        ordering = ['order']  # Added ordering

class ChatRoom(models.Model):
    room_name = models.CharField(max_length=255, unique=True)
    user1 = models.ForeignKey(Users, on_delete=models.CASCADE, related_name='chat_rooms1')
    user2 = models.ForeignKey(Users, on_delete=models.CASCADE, related_name='chat_rooms2')
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'chat_rooms'
        unique_together = ('user1', 'user2')
    
    def __str__(self):
        return f"Chat between {self.user1.username} and {self.user2.username}"

class ChatMessage(models.Model):
    room = models.ForeignKey(ChatRoom, on_delete=models.CASCADE, related_name='messages')
    sender = models.ForeignKey(Users, on_delete=models.CASCADE, related_name='sent_messages')
    receiver = models.ForeignKey(Users, on_delete=models.CASCADE, related_name='received_messages')
    content = models.TextField()
    timestamp = models.DateTimeField(auto_now_add=True)
    is_read = models.BooleanField(default=False)
    is_admin_reply = models.BooleanField(default=False)
    requires_admin_attention = models.BooleanField(default=False)
    
    class Meta:
        db_table = 'chat_messages'
        ordering = ['timestamp']
    
    def __str__(self):
        return f"Message from {self.sender.username} to {self.receiver.username}"