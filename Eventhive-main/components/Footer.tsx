import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900/80 backdrop-blur-sm border-t border-slate-700/50 mt-12">
      <div className="container mx-auto px-4 py-6">
        <div className="text-center text-slate-400 text-sm">
          <p>&copy; {new Date().getFullYear()} EventHive. All rights reserved.</p>
          <p className="mt-1">Crafted with ❤️ for event lovers.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;