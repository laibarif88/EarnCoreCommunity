import React from 'react';
import { Modal, ModalOverlay, ModalContent, ModalHeader, ModalCloseButton, ModalBody, Input } from '@chakra-ui/react';
import { FaSearch } from 'react-icons/fa';

const SearchModal = ({ isOpen, onClose, handleSearchChange, handleSearchSubmit, localQuery }) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} isCentered>
      <ModalOverlay />
      <ModalContent>
        <ModalHeader>Search the Community</ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          <div className="search-input">
            <FaSearch className="search-overlay-icon" />
            <Input
              type="text"
              placeholder="Search here..."
              value={localQuery}
              onChange={handleSearchChange}
              onKeyDown={handleSearchSubmit}
              
            />
          </div>
          <p>Try searching for posts, usernames, titles, or content...</p>
        </ModalBody>
      </ModalContent>
    </Modal>
  );
};

export default SearchModal;
