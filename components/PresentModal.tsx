'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';

interface PresentModalProps {
  presents: Array<{
    id: string;
    image_url: string;
    opened_at: string;
    commits?: {
      message: string;
      repository: string;
      commit_date: string;
    };
  }>;
  onClose: () => void;
}

export default function PresentModal({ presents, onClose }: PresentModalProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isRevealed, setIsRevealed] = useState(false);

  const currentPresent = presents[currentIndex];

  useEffect(() => {
    setIsRevealed(false);
    const timer = setTimeout(() => setIsRevealed(true), 100);
    return () => clearTimeout(timer);
  }, [currentIndex]);

  const handleNext = () => {
    if (currentIndex < presents.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      onClose();
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  if (!currentPresent) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-2xl w-full p-8 relative shadow-2xl">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 text-2xl"
        >
          ×
        </button>

        <div className="text-center space-y-6">
          <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
            🎁 New Present{presents.length > 1 ? 's' : ''}!
          </h2>

          {presents.length > 1 && (
            <p className="text-gray-600 dark:text-gray-400">
              {currentIndex + 1} of {presents.length}
            </p>
          )}

          <div className={`transition-all duration-500 ${isRevealed ? 'scale-100 opacity-100' : 'scale-75 opacity-0'}`}>
            <div className="relative w-64 h-64 mx-auto bg-gradient-to-br from-purple-100 to-blue-100 dark:from-purple-900 dark:to-blue-900 rounded-3xl p-8 shadow-lg">
              <Image
                src={currentPresent.image_url}
                alt="Smiski present"
                fill
                className="object-contain p-4"
              />
            </div>
          </div>

          {currentPresent.commits && (
            <div className="text-left bg-gray-50 dark:bg-gray-700 rounded-lg p-4 space-y-2">
              <div className="text-sm text-gray-500 dark:text-gray-400">
                {currentPresent.commits.repository}
              </div>
              <div className="text-base font-medium text-gray-900 dark:text-gray-100">
                {currentPresent.commits.message.split('\n')[0]}
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400">
                {new Date(currentPresent.commits.commit_date).toLocaleDateString()}
              </div>
            </div>
          )}

          <div className="flex gap-4 justify-center pt-4">
            {currentIndex > 0 && (
              <button
                onClick={handlePrev}
                className="px-6 py-3 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-lg font-semibold hover:opacity-90 transition-opacity"
              >
                ← Previous
              </button>
            )}
            <button
              onClick={handleNext}
              className="px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg font-semibold hover:opacity-90 transition-opacity"
            >
              {currentIndex < presents.length - 1 ? 'Next →' : 'Done! 🎉'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}


