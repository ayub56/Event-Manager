import React, { useEffect, useRef, useCallback } from 'react';
import { Ticket } from '../types';

interface TicketViewProps {
  ticket: Ticket;
  onClose: () => void;
}

const TicketView: React.FC<TicketViewProps> = ({ ticket, onClose }) => {
  const qrCanvasRef = useRef<HTMLCanvasElement>(null);
  const ticketRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (qrCanvasRef.current && ticket.qrCodeData && (window as any).QRCode) {
      (window as any).QRCode.toCanvas(qrCanvasRef.current, ticket.qrCodeData, {
          width: 240, // Increased size for better visibility
          margin: 1,
          color: {
              dark: '#111827',
              light: '#FFFFFF'
          }
      }, (error: Error | null) => {
        if (error) console.error(error);
      });
    }
  }, [ticket.qrCodeData]);

  const handleDownload = useCallback(() => {
    if (ticketRef.current && (window as any).html2canvas) {
        const ticketElement = ticketRef.current;
        const shimmerElement = ticketElement.querySelector('.shimmer-effect') as HTMLElement;
        if(shimmerElement) shimmerElement.style.display = 'none';

        (window as any).html2canvas(ticketElement, {
            backgroundColor: '#f9fafb', // Match ticket bg for cleaner image
            useCORS: true,
            scale: 2, 
        }).then((canvas: HTMLCanvasElement) => {
            const link = document.createElement('a');
            link.download = `EventHive-Ticket-${ticket.id}.png`;
            link.href = canvas.toDataURL('image/png');
            link.click();
            if(shimmerElement) shimmerElement.style.display = 'block';
        }).catch((err: any) => {
            console.error("Failed to download ticket:", err);
            if(shimmerElement) shimmerElement.style.display = 'block';
        });
    }
  }, [ticket.id]);
  
  const eventDate = new Date(ticket.eventDate);
  const purchaseDate = new Date(ticket.purchaseDate);

  const formattedEventDate = eventDate.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const formattedEventTime = eventDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  const formattedPurchaseDate = purchaseDate.toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });

  return (
    <div className="flex flex-col items-center justify-center">
        <div 
            ref={ticketRef} 
            className="w-full max-w-md bg-gray-50 rounded-2xl shadow-2xl p-6 text-gray-900 mx-auto relative transform transition-all duration-300 animate-fade-in-up overflow-hidden"
        >
            <div className="shimmer-effect"></div>
            <div className="text-center pb-6 border-b-2 border-dashed border-gray-300">
                <h2 className="text-sm font-semibold uppercase text-indigo-600 tracking-widest">Admit One</h2>
                <p className="text-4xl font-bold mt-1 text-gray-800">{ticket.eventName}</p>
                <p className="text-gray-500 italic mt-3 text-center px-4">"{ticket.confirmationMessage}"</p>
            </div>
            
            <div className="grid grid-cols-2 gap-6 py-6 border-b-2 border-dashed border-gray-300">
                <div className="flex items-start gap-3">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                    <div>
                        <p className="text-xs font-bold text-gray-500">DATE & TIME</p>
                        <p className="font-semibold">{formattedEventDate} at {formattedEventTime}</p>
                    </div>
                </div>
                <div className="flex items-start gap-3 justify-end text-right">
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                    <div>
                        <p className="text-xs font-bold text-gray-500">LOCATION</p>
                        <p className="font-semibold">{ticket.eventLocation}</p>
                    </div>
                </div>
            </div>

            <div className="flex justify-between items-center py-4">
                <div>
                    <p className="text-xs font-bold text-gray-500">PURCHASED</p>
                    <p className="font-semibold text-sm">{formattedPurchaseDate}</p>
                </div>
                <div>
                    <p className="text-xs font-bold text-gray-500 text-right">TICKET ID</p>
                    <p className="font-mono text-lg text-right tracking-wider">{ticket.id}</p>
                </div>
            </div>

            <div className="bg-gray-100 rounded-xl p-6 mt-4 shadow-inner text-center border-2 border-dashed border-gray-300">
                <p className="text-sm font-bold text-gray-500 mb-3 tracking-widest">SCAN AT ENTRY</p>
                <canvas ref={qrCanvasRef} className="rounded-lg shadow-md animate-qr-code mx-auto"></canvas>
                <p className="text-xs text-gray-400 mt-4">This code contains your unique ticket details.</p>
            </div>
            
            <div className="absolute bg-slate-900 w-12 h-12 rounded-full -left-6 top-1/2 -translate-y-1/2"></div>
            <div className="absolute bg-slate-900 w-12 h-12 rounded-full -right-6 top-1/2 -translate-y-1/2"></div>
        </div>
        <div className="flex items-center justify-center gap-4 mt-8">
            <button
                onClick={onClose}
                className="bg-slate-700 text-white font-semibold py-3 px-8 rounded-lg transition-all duration-300 hover:bg-slate-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-indigo-500 flex items-center gap-2"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" /></svg>
                Back to Events
            </button>
            <button
                onClick={handleDownload}
                className="bg-indigo-600 text-white font-semibold py-3 px-8 rounded-lg transition-all duration-300 hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-indigo-500 flex items-center gap-2"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM6.293 9.293a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
                Download Ticket
            </button>
        </div>

        <style>{`
            @keyframes fade-in-up {
                0% { opacity: 0; transform: translateY(20px); }
                100% { opacity: 1; transform: translateY(0); }
            }
            .animate-fade-in-up { animation: fade-in-up 0.5s ease-out forwards; }

            @keyframes fade-in-scale {
                0% { opacity: 0; transform: scale(0.95); }
                100% { opacity: 1; transform: scale(1); }
            }
            .animate-qr-code {
                opacity: 0;
                animation: fade-in-scale 0.6s ease-out 0.5s forwards;
            }

            @keyframes shimmer-effect {
                0% { transform: translateX(-100%) skewX(-20deg); }
                100% { transform: translateX(200%) skewX(-20deg); }
            }
            .shimmer-effect {
                position: absolute;
                top: 0;
                left: 0;
                width: 50%;
                height: 100%;
                background: linear-gradient( to right, rgba(255, 255, 255, 0) 0%, rgba(255, 255, 255, 0.3) 50%, rgba(255, 255, 255, 0) 100% );
                opacity: 0.5;
                animation: shimmer-effect 4s infinite linear;
                z-index: 1;
            }
        `}</style>
    </div>
  );
};

export default TicketView;