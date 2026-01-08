import { useState } from 'react';
import { useAdmin } from '../context/AdminContext';

export default function AdminLoginModal({ isOpen, onClose }) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const { login } = useAdmin();

  if (!isOpen) return null;

  const handleNumberClick = (num) => {
    if (pin.length < 4) {
      const newPin = pin + num;
      setPin(newPin);
      setError('');
    }
  };

  const handleBackspace = () => {
    setPin(pin.slice(0, -1));
    setError('');
  };

  const handleClear = () => {
    setPin('');
    setError('');
  };

  const handleSubmit = () => {
    if (pin.length !== 4) {
      setError('Please enter a 4-digit PIN');
      return;
    }

    const success = login(pin);
    if (success) {
      setPin('');
      setError('');
      onClose();
    } else {
      setError('Incorrect PIN');
      setPin('');
    }
  };

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      setPin('');
      setError('');
      onClose();
    }
  };

  const numberButtons = [
    [1, 2, 3],
    [4, 5, 6],
    [7, 8, 9],
    ['C', 0, '<']
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70"
      onClick={handleBackdropClick}
    >
      <div
        className="w-full max-w-sm rounded p-6"
        style={{ backgroundColor: '#1E2329' }}
      >
        <h2
          className="mb-6 text-center text-2xl font-bold"
          style={{ color: '#FFC81B' }}
        >
          Admin Login
        </h2>

        {/* PIN Display */}
        <div className="mb-6 flex justify-center gap-3">
          {[0, 1, 2, 3].map((index) => (
            <div
              key={index}
              className="flex h-14 w-14 items-center justify-center rounded border-2 text-2xl font-bold"
              style={{
                borderColor: pin.length > index ? '#FFC81B' : '#3A4149',
                backgroundColor: '#2A3139',
                color: '#FFFFFF'
              }}
            >
              {pin[index] ? '*' : ''}
            </div>
          ))}
        </div>

        {/* Error Message */}
        {error && (
          <p className="mb-4 text-center text-sm text-red-500">{error}</p>
        )}

        {/* Number Pad */}
        <div className="mb-6 grid gap-3">
          {numberButtons.map((row, rowIndex) => (
            <div key={rowIndex} className="flex justify-center gap-3">
              {row.map((item) => (
                <button
                  key={item}
                  onClick={() => {
                    if (item === 'C') handleClear();
                    else if (item === '<') handleBackspace();
                    else handleNumberClick(item);
                  }}
                  className="flex h-14 w-14 items-center justify-center rounded text-xl font-semibold transition-all hover:scale-105 active:scale-95"
                  style={{
                    backgroundColor: item === 'C' || item === '<' ? '#3A4149' : '#2A3139',
                    color: item === 'C' || item === '<' ? '#FFC81B' : '#FFFFFF'
                  }}
                >
                  {item === '<' ? (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-6 w-6"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2M3 12l6.414 6.414a2 2 0 001.414.586H19a2 2 0 002-2V7a2 2 0 00-2-2h-8.172a2 2 0 00-1.414.586L3 12z"
                      />
                    </svg>
                  ) : (
                    item
                  )}
                </button>
              ))}
            </div>
          ))}
        </div>

        {/* Submit Button */}
        <button
          onClick={handleSubmit}
          className="w-full rounded py-3 text-lg font-bold transition-all hover:opacity-90 active:scale-98"
          style={{
            backgroundColor: '#FFC81B',
            color: '#1E2329'
          }}
        >
          Login
        </button>

        {/* Cancel Button */}
        <button
          onClick={() => {
            setPin('');
            setError('');
            onClose();
          }}
          className="mt-3 w-full rounded py-2 text-sm transition-all hover:opacity-80"
          style={{
            backgroundColor: 'transparent',
            color: '#8A9199',
            border: '1px solid #3A4149'
          }}
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
