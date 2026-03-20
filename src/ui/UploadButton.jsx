import React, { useRef } from 'react';
import NeoButton from './NeoButton.jsx';

export default function UploadButton({
  accept = 'image/*,application/pdf',
  onSelect,
  children = 'Upload prescription',
  ...props
}) {
  const inputRef = useRef(null);

  return (
    <>
      <input
        ref={inputRef}
        accept={accept}
        hidden={true}
        type="file"
        onChange={(event) => onSelect?.(event.target.files?.[0] || null)}
      />
      <NeoButton {...props} onClick={() => inputRef.current?.click()}>
        {children}
      </NeoButton>
    </>
  );
}
