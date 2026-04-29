// src/KeyboardShortcutsModals/KeyboardShortcutsModal.js
import React from 'react';
import './KeyboardShortcutsModal.css';

const KeyboardShortcutsModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h2>Keyboard Shortcuts</h2>

        {/* Basics Section */}
        <div className="shortcut-section">
          <h3>Basics</h3>
          <div className="shortcut-item">
            <span className="shortcut-name">Open search</span>
            <span className="shortcut-key">Ctrl + K</span>
          </div>
          <div className="shortcut-item">
            <span className="shortcut-name">Open keyboard shortcuts</span>
            <span className="shortcut-key">Ctrl + /</span>
          </div>
          <div className="shortcut-item">
            <span className="shortcut-name">Toggle light/dark mode</span>
            <span className="shortcut-key">Ctrl + Alt + U</span>
          </div>
        </div>

        {/* Notifications Section */}
        <div className="shortcut-section">
          <h3>Notifications</h3>
          <div className="shortcut-item">
            <span className="shortcut-name">Open notifications</span>
            <span className="shortcut-key">Alt + N</span>
          </div>
          <div className="shortcut-item">
            <span className="shortcut-name">Open direct messages</span>
            <span className="shortcut-key">Alt + M</span>
          </div>
          <div className="shortcut-item">
            <span className="shortcut-name">Open chat threads</span>
            <span className="shortcut-key">Alt + T</span>
          </div>
          <div className="shortcut-item">
            <span className="shortcut-name">Open bookmarks</span>
            <span className="shortcut-key">Alt + B</span>
          </div>
          <div className="shortcut-item">
            <span className="shortcut-name">Customize notifications</span>
            <span className="shortcut-key">Alt + C, N</span>
          </div>
        </div>

        {/* Profile Section */}
        <div className="shortcut-section">
          <h3>Profile</h3>
          <div className="shortcut-item">
            <span className="shortcut-name">Edit your profile</span>
            <span className="shortcut-key">Alt + G, P</span>
          </div>
          <div className="shortcut-item">
            <span className="shortcut-name">View your profile</span>
            <span className="shortcut-key">Alt + G, V</span>
          </div>
        </div>

        {/* Post Section */}
        <div className="shortcut-section">
          <h3>Post</h3>
          <div className="shortcut-item">
            <span className="shortcut-name">Write a post</span>
            <span className="shortcut-key">Ctrl + Shift + P</span>
          </div>
        </div>

        {/* Community Section */}
        <div className="shortcut-section">
          <h3>Community Switching</h3>
          <div className="shortcut-item">
            <span className="shortcut-name">A specific community</span>
            <span className="shortcut-key">Alt + G, 1-9</span>
          </div>
        </div>

        {/* Navigation Section */}
        <div className="shortcut-section">
          <h3>Navigation</h3>
          <div className="shortcut-item">
            <span className="shortcut-name">Home feed</span>
            <span className="shortcut-key">Alt + G, H</span>
          </div>
          <div className="shortcut-item">
            <span className="shortcut-name">Course directory</span>
            <span className="shortcut-key">Alt + G, C</span>
          </div>
          <div className="shortcut-item">
            <span className="shortcut-name">Event directory</span>
            <span className="shortcut-key">Alt + G, E</span>
          </div>
        </div>

        {/* Text Editor Section */}
        <div className="shortcut-section">
          <h3>Text Editor</h3>
          <div className="shortcut-item">
            <span className="shortcut-name">Slash commands</span>
            <span className="shortcut-key">/</span>
          </div>
          <div className="shortcut-item">
            <span className="shortcut-name">Emoji autocomplete</span>
            <span className="shortcut-key">:</span>
          </div>
          <div className="shortcut-item">
            <span className="shortcut-name">Mentions autocomplete</span>
            <span className="shortcut-key">@</span>
          </div>
        </div>

        {/* Clipboard Section */}
        <div className="shortcut-section">
          <h3>Clipboard</h3>
          <div className="shortcut-item">
            <span className="shortcut-name">Copy</span>
            <span className="shortcut-key">Ctrl + C</span>
          </div>
          <div className="shortcut-item">
            <span className="shortcut-name">Cut</span>
            <span className="shortcut-key">Ctrl + X</span>
          </div>
          <div className="shortcut-item">
            <span className="shortcut-name">Paste</span>
            <span className="shortcut-key">Ctrl + V</span>
          </div>
          <div className="shortcut-item">
            <span className="shortcut-name">Paste without formatting</span>
            <span className="shortcut-key">Ctrl + Shift + V</span>
          </div>
        </div>

        {/* Undo/Redo Section */}
        <div className="shortcut-section">
          <h3>Undo/Redo</h3>
          <div className="shortcut-item">
            <span className="shortcut-name">Undo</span>
            <span className="shortcut-key">Ctrl + Z</span>
          </div>
          <div className="shortcut-item">
            <span className="shortcut-name">Redo</span>
            <span className="shortcut-key">Ctrl + Shift + Z</span>
          </div>
        </div>

        {/* Formatting Section */}
        <div className="shortcut-section">
          <h3>Formatting</h3>
          <div className="shortcut-item">
            <span className="shortcut-name">Add a line break</span>
            <span className="shortcut-key">Shift + ↵</span>
          </div>
          <div className="shortcut-item">
            <span className="shortcut-name">Bold</span>
            <span className="shortcut-key">Ctrl + B</span>
          </div>
          <div className="shortcut-item">
            <span className="shortcut-name">Italic</span>
            <span className="shortcut-key">Ctrl + I</span>
          </div>
          <div className="shortcut-item">
            <span className="shortcut-name">Underline</span>
            <span className="shortcut-key">Ctrl + U</span>
          </div>
          <div className="shortcut-item">
            <span className="shortcut-name">Strikethrough</span>
            <span className="shortcut-key">Ctrl + Shift + X</span>
          </div>
        </div>

        <button className="close-modal" onClick={onClose}>Close</button>
      </div>
    </div>
  );
};

export default KeyboardShortcutsModal;
