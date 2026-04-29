from channels.generic.websocket import AsyncWebsocketConsumer
import json
from .models import ChatMessage, Users, ChatRoom
from django.core.exceptions import ObjectDoesNotExist
import logging
from channels.db import database_sync_to_async

logger = logging.getLogger(__name__)

class ChatConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        try:
            self.room_name = self.scope['url_route']['kwargs']['room_name']
            self.room_group_name = f'chat_{self.room_name}'

            # Join room group
            await self.channel_layer.group_add(
                self.room_group_name,
                self.channel_name
            )

            await self.accept()
        except Exception as e:
            logger.error(f"WebSocket connection error: {str(e)}")
            await self.close()

    async def disconnect(self, close_code):
        # Leave room group
        try:
            await self.channel_layer.group_discard(
                self.room_group_name,
                self.channel_name
            )
        except Exception as e:
            logger.error(f"WebSocket disconnection error: {str(e)}")

    async def receive(self, text_data):
        try:
            text_data_json = json.loads(text_data)
            message = text_data_json['message']
            sender_id = text_data_json['sender_id']
            receiver_id = text_data_json['receiver_id']
            room_name = text_data_json['room_name']

            # Get user and room objects
            sender = await self.get_user(sender_id)
            receiver = await self.get_user(receiver_id)
            room = await self.get_chat_room(room_name)

            # Check if this is a real-to-fake message
            is_real_to_fake = sender.status == 'real' and receiver.status == 'fake'
            
            # Create message in database
            chat_message = await self.create_chat_message(room, sender, receiver, message, is_real_to_fake)

            # Prepare message data to send
            message_data = {
                'id': chat_message.id,
                'sender': {
                    'user_id': sender.user_id,
                    'username': sender.username,
                    'userpic': sender.userpic or '',
                },
                'receiver': {
                    'user_id': receiver.user_id,
                    'username': receiver.username,
                    'userpic': receiver.userpic or '',
                },
                'content': message,
                'timestamp': str(chat_message.timestamp),
                'is_read': chat_message.is_read,
                'requires_admin_attention': is_real_to_fake,
                'room': room_name
            }

            # Determine who should receive this message
            if is_real_to_fake:
                await self.handle_real_to_fake_message(message_data, sender, receiver, room_name)
            else:
                await self.handle_normal_message(message_data, sender, receiver, room_name)

        except Exception as e:
            logger.error(f"Error processing message: {str(e)}")
            await self.send(text_data=json.dumps({
                'error': str(e),
                'type': 'error'
            }))

    async def chat_message(self, event):
        # Send message to WebSocket
        if 'error' not in event:
            await self.send(text_data=json.dumps(event))

    # Helper methods
    @database_sync_to_async
    def get_user(self, user_id):
        try:
            return Users.objects.get(user_id=user_id)
        except ObjectDoesNotExist:
            raise Exception(f"User with ID {user_id} does not exist")

    @database_sync_to_async
    def get_chat_room(self, room_name):
        try:
            return ChatRoom.objects.get(room_name=room_name)
        except ObjectDoesNotExist:
            raise Exception(f"Chat room {room_name} does not exist")

    @database_sync_to_async
    def create_chat_message(self, room, sender, receiver, message, requires_admin_attention):
        return ChatMessage.objects.create(
            room=room,
            sender=sender,
            receiver=receiver,
            content=message,
            requires_admin_attention=requires_admin_attention
        )

    async def handle_real_to_fake_message(self, message_data, sender, receiver, room_name):
        # Only send to admin users
        admin_users = await database_sync_to_async(list)(Users.objects.filter(role='admin'))
        for admin in admin_users:
            await self.channel_layer.group_send(
                f'user_{admin.user_id}',
                {
                    'type': 'chat_message',
                    **message_data
                }
            )

    async def handle_normal_message(self, message_data, sender, receiver, room_name):
        # Send to all in the room (normal message)
        await self.channel_layer.group_send(
            self.room_group_name,
            {
                'type': 'chat_message',
                **message_data
            }
        )