import React from 'react';
import { Event } from '../types';

interface EventCardProps {
  event: Event;
  onBuyTicket: (event: Event) => void;
  index: number;
}

const CalendarIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
);

const LocationIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
);

const EventCard: React.FC<EventCardProps> = ({ event, onBuyTicket, index }) => {
  const eventDate = new Date(event.date);
  const formattedDate = eventDate.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <>
      <div 
        className="glowing-card bg-slate-800 rounded-xl overflow-hidden shadow-lg transition-all duration-300 animate-card-fade-in relative"
        style={{ animationDelay: `${index * 100}ms` }}
      >
        <div className="glowing-card-border"></div>
        <div className="relative">
            <img className="w-full h-52 object-cover" src={event.imageUrl} alt={event.title} />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/20 to-transparent"></div>
            <div className="absolute bottom-0 left-0 p-4">
                <h2 className="text-2xl font-bold text-white tracking-tight">{event.title}</h2>
            </div>
        </div>
        <div className="p-5">
          <p className="text-slate-400 mb-4 text-sm leading-relaxed h-12 overflow-hidden">{event.description}</p>
          <div className="flex items-center text-slate-300 text-sm mb-2">
            <CalendarIcon className="w-5 h-5 mr-2 text-indigo-400" />
            <span>{formattedDate}</span>
          </div>
          <div className="flex items-center text-slate-300 text-sm mb-5">
            <LocationIcon className="w-5 h-5 mr-2 text-indigo-400" />
            <span>{event.location}</span>
          </div>
          <div className="flex justify-between items-center">
             <span className="text-2xl font-bold text-white bg-indigo-600/20 text-indigo-300 py-1 px-3 rounded-lg">${event.price.toFixed(2)}</span>
            <button
              onClick={() => onBuyTicket(event)}
              className="bg-indigo-600 text-white font-semibold py-2 px-6 rounded-lg transition-all duration-300 hover:bg-indigo-500 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-indigo-500"
            >
              Buy Ticket
            </button>
          </div>
        </div>
      </div>
      <style>{`
        @keyframes card-fade-in {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .animate-card-fade-in {
            opacity: 0;
            animation: card-fade-in 0.5s ease-out forwards;
        }

        .glowing-card {
            position: relative;
        }

        .glowing-card-border {
            position: absolute;
            inset: 0;
            border-radius: 12px;
            padding: 2px;
            background: conic-gradient(from 180deg at 50% 50%, rgba(86, 75, 203, 0) 0deg, #818cf8 55.95deg, rgba(129, 140, 248, 0.4) 115.63deg, rgba(165, 180, 252, 0.2) 202.5deg, rgba(86, 75, 203, 0) 360deg);
            -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
            -webkit-mask-composite: xor;
            mask-composite: exclude;
            z-index: 0;
            opacity: 0;
            transition: opacity 0.3s ease-in-out;
        }

        .glowing-card:hover .glowing-card-border {
            opacity: 1;
            animation: spin 4s linear infinite;
        }

        @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
        }
      `}</style>
    </>
  );
};

export default EventCard;