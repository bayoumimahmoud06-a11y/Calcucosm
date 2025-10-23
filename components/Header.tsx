
import React from 'react';

interface HeaderProps {
  title: string;
  language: 'en' | 'ar';
  setLanguage: (lang: 'en' | 'ar') => void;
}

const Header: React.FC<HeaderProps> = ({ title, language, setLanguage }) => {
  const toggleLanguage = () => {
    setLanguage(language === 'en' ? 'ar' : 'en');
  };

  return (
    <header className="bg-white shadow-sm p-4 flex justify-between items-center">
      <h2 className="text-2xl font-bold text-gray-700">{title}</h2>
      <div className="flex items-center">
        <button
          onClick={toggleLanguage}
          className="bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold py-2 px-4 rounded-md transition-colors"
        >
          {language === 'en' ? 'العربية' : 'English'}
        </button>
      </div>
    </header>
  );
};

export default Header;
