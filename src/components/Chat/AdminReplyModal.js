import React, { useState } from 'react';
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalCloseButton,
  ModalBody,
  ModalFooter,
  Button,
  Textarea,
  useToast,
} from '@chakra-ui/react';
import axios from 'axios';

const AdminReplyModal = ({ isOpen, onClose, roomName, fakeUser, realUser }) => {
  const [message, setMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const toast = useToast();
  const adminId = localStorage.getItem('userID');

  const handleSendReply = async () => {
    if (!message.trim()) return;
    
    try {
      setIsSending(true);
      
      await axios.post(`${process.env.REACT_APP_BACKEND_URL}/api/accounts/admin-reply/`, {
        admin_id: adminId,
        room_name: roomName,
        content: message
      });
      
      toast({
        title: 'Reply sent',
        description: `Your reply has been sent as ${fakeUser.username}`,
        status: 'success',
        duration: 5000,
        isClosable: true,
      });
      
      onClose();
      setMessage('');
    } catch (error) {
      toast({
        title: 'Error sending reply',
        description: error.message,
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="lg">
      <ModalOverlay />
      <ModalContent>
        <ModalHeader>Reply as {fakeUser.username}</ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          <Textarea
            placeholder={`Type your reply to ${realUser.username} as ${fakeUser.username}...`}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={6}
          />
        </ModalBody>
        <ModalFooter>
          <Button variant="ghost" mr={3} onClick={onClose}>
            Cancel
          </Button>
          <Button
            colorScheme="blue"
            onClick={handleSendReply}
            isLoading={isSending}
            isDisabled={!message.trim()}
          >
            Send Reply
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default AdminReplyModal;