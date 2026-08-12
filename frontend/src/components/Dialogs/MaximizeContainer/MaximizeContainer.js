import React, { useEffect } from 'react';
import ReactDOM from 'react-dom';

const modalRootEl = document.getElementById('modal-root');
let container = null;

const MaximizeContainer = ({ children, maximized }) => {
  useEffect(() => {
    container = document.createElement('div');
    modalRootEl.appendChild(container);

    return () => {
      if (modalRootEl.firstChild) {
        modalRootEl.removeChild(container);
      }
    };
  }, []);

  useEffect(() => {
    if (maximized && container) {
      container.className = 'maximize-container';
      modalRootEl.appendChild(container);
    } else {
      container.removeAttribute('class');
      modalRootEl.removeChild(container);
    }
  }, [maximized]);

  if (!maximized) {
    return (
      <>
        {children}
      </>
    );
  }
  return ReactDOM.createPortal(
    children,
    container,
  );
};

export default MaximizeContainer;
