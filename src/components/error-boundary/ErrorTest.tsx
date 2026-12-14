import { useState } from 'react';

export default function ErrorTest() {
  const [shouldThrow, setShouldThrow] = useState(false);

  if (shouldThrow) {
    throw new Error('Test error triggered by user');
  }

  return (
    <div className="error-test-container">
      <button type="button" className="error-test-button" onClick={() => setShouldThrow(true)}>
        Test Error Boundary
      </button>
    </div>
  );
}
