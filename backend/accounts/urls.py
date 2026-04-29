from django.urls import path
from .views import SignupView, LoginView, ResetPasswordView
from .views import PostListView, CommentListView, PostDetailView,CommunityListView,CommunityDetailView, AddCommentView
from .views import LikeListView, LikePost,ResourceListView, ResourceDetailView,CourseListView, CourseDetailView
from .views import LikeComment,UsersListView,PostCreateView,DeleteCommentView,UserUpdateView,FakeUsersListView
from .views import NotificationListView,NotificationUpdateView,ContactUsView
from .views import CourseListCreateView, CourseRetrieveUpdateDestroyView
from .views import (
    CourseKeyPointsUpdateView,
    CourseStepsUpdateView,MarkMessageReadView,
    CourseResourceSheetsUpdateView,CourseStatusToggleView,UserDetailView,AdminReplyView
)
from .views import ChatRoomView, ChatMessagesView, StartChatView,UserSearchView,ChatMessageView

urlpatterns = [
    path('courses/', CourseListCreateView.as_view(), name='course-list-create'),
    # path('courses/<int:id>/', CourseRetrieveUpdateDestroyView.as_view(), name='course-detail'),
    path('courses/<int:id>/', CourseRetrieveUpdateDestroyView.as_view(), name='course-detail'),
    path('courses/<int:course_id>/key_points/', CourseKeyPointsUpdateView.as_view(), name='course-key-points'),
    path('courses/<int:course_id>/steps/', CourseStepsUpdateView.as_view(), name='course-steps'),
    path('courses/<int:course_id>/resource_sheets/', CourseResourceSheetsUpdateView.as_view(), name='course-resource-sheets'),
    path('courses/<int:course_id>/toggle-status/', CourseStatusToggleView.as_view(), name='course-toggle-status'),
    path('signup/', SignupView.as_view(), name='signup'),
    path('login/', LoginView.as_view(), name='login'),
    path('users/<int:user_id>/', UserUpdateView.as_view(), name='user-update'),
    path('users/', UsersListView.as_view(), name='users-list'),
    path('fake-users/', FakeUsersListView.as_view(), name='fake-users'),
    path('notifications/', NotificationListView.as_view(), name='notification-list'),
    path('notifications/<int:notification_id>/', NotificationUpdateView.as_view(), name='notification-update'),  
    path('posts/create/', PostCreateView.as_view(), name='post-create'),
    path('comments/delete/<int:comment_id>/', DeleteCommentView.as_view(), name='delete-comment'),
    path('reset-password/', ResetPasswordView.as_view(), name='reset-password'),
    path('posts/<int:post_id>/like/', LikePost.as_view(), name='like_post'),
    path('posts/<int:post_id>/likes/', LikeListView.as_view(), name='post-likes'),
    path('comments/<int:comment_id>/likes/', LikeListView.as_view(), name='comment-likes'),
    path('posts/', PostListView.as_view(), name='post-list'),
    path('comments/', AddCommentView.as_view(), name='add_comment'),
    path('posts/<int:post_id>/comments/', CommentListView.as_view(), name='post-comments'),
    path('posts/<int:pk>/', PostDetailView.as_view(), name='post-detail'),
    path('communities/', CommunityListView.as_view(), name='community-list'),
    path('communities/<int:community_id>/', CommunityDetailView.as_view(), name='community_detail'),
    path('resources/', ResourceListView.as_view(), name='resource-list'),
    path('resources/<int:resource_id>/', ResourceDetailView.as_view(), name='resource-detail'),
    path('courses/', CourseListView.as_view(), name='course-list'),
    path('courses/<int:course_id>/', CourseDetailView.as_view(), name='course-detail'),
    path('posts/<int:post_id>/comments/<int:comment_id>/like/', LikeComment.as_view(), name='like_comment'),
    path('contact-us/', ContactUsView.as_view(), name='contact-us'),
    path('user-detail/<int:user_id>/', UserDetailView.as_view(), name='user-detail'),
    # path('/posts/', UserPostsView.as_view(), name='user-posts'),
    path('rooms/', ChatRoomView.as_view(), name='chat-rooms'),
    path('messages/<str:room_name>/', ChatMessagesView.as_view(), name='chat-messages'),
    path('start/', StartChatView.as_view(), name='start-chat'),
    path('search/', UserSearchView.as_view(), name='user-search'),
    path('messages/', ChatMessageView.as_view(), name='chat-messages'),
    path('admin-reply/', AdminReplyView.as_view(), name='admin-reply'),
    path('mark_message_read/', MarkMessageReadView.as_view(), name='mark_message_read'),
]