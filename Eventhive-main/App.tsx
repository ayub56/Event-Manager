import React, { useState, useCallback, useMemo } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Event, Ticket } from './types';
import Header from './components/Header';
import Footer from './components/Footer';
import EventCard from './components/EventCard';
import TicketView from './components/TicketView';
import Spinner from './components/Spinner';

const MOCK_EVENTS: Event[] = [
  {
    id: 'EVT001',
    title: 'Starlight Music Festival',
    date: '2024-09-15T18:00:00Z',
    location: 'Meadowbrook Park',
    price: 75.00,
    imageUrl: 'https://picsum.photos/seed/music/600/400',
    description: 'An unforgettable night under the stars with performances from world-renowned artists. Experience a fusion of genres from electronic to indie rock.'
  },
  {
    id: 'EVT002',
    title: 'InnovateX Tech Conference',
    date: '2024-10-22T09:00:00Z',
    location: 'Grand Convention Center',
    price: 199.00,
    imageUrl: 'https://picsum.photos/seed/tech/600/400',
    description: 'Join industry leaders and innovators to explore the future of technology. Keynotes, workshops, and networking opportunities await.'
  },
  {
    id: 'EVT003',
    title: 'The Artful Palate: Food & Wine Expo',
    date: '2024-11-05T12:00:00Z',
    location: 'The Waterfront Pavilion',
    price: 120.00,
    imageUrl: 'https://picsum.photos/seed/food/600/400',
    description: 'A culinary journey featuring celebrity chefs, wine tasting sessions, and gourmet food stalls. Perfect for foodies and wine connoisseurs.'
  },
  {
    id: 'EVT004',
    title: 'Cosmic Wonders Astronomy Night',
    date: '2024-09-28T21:00:00Z',
    location: 'Stargazer\'s Observatory',
    price: 40.00,
    imageUrl: 'https://picsum.photos/seed/space/600/400',
    description: 'Explore the cosmos with high-powered telescopes and guided tours of the constellations by expert astronomers. A magical night for all ages.'
  },
  {
    id: 'EVT005',
    title: 'Oceanic Dreams Art Exhibit',
    date: '2024-11-12T10:00:00Z',
    location: 'Azure Gallery',
    price: 60.00,
    imageUrl: 'https://picsum.photos/seed/art/600/400',
    description: 'Immerse yourself in a stunning collection of marine-inspired art from contemporary artists. A portion of proceeds supports ocean conservation.'
  },
  {
    id: 'EVT006',
    title: 'Indie Film Festival 2024',
    date: '2023-08-19T14:00:00Z',
    location: 'The Grand Cinema',
    price: 25.00,
    imageUrl: 'https://picsum.photos/seed/film/600/400',
    description: 'Discover the next generation of filmmakers. A showcase of groundbreaking short films, documentaries, and feature presentations.'
  },
  {
    id: 'EVT007',
    title: 'Quantum Computing Summit',
    date: '2024-12-02T09:00:00Z',
    location: 'Institute of Science',
    price: 350.00,
    imageUrl: 'https://picsum.photos/seed/science/600/400',
    description: 'A deep dive into the world of quantum computing with leading researchers and pioneers. For academics and industry professionals.'
  },
  {
    id: 'EVT008',
    title: 'City Marathon & Fitness Expo',
    date: '2024-10-05T07:00:00Z',
    location: 'Downtown Central Park',
    price: 55.00,
    imageUrl: 'https://picsum.photos/seed/sports/600/400',
    description: 'Join thousands of runners in the annual city marathon. The event is accompanied by a fitness expo with the latest gear and health products.'
  },
  {
    id: 'EVT009',
    title: 'Vintage & Vinyl Record Fair',
    date: '2023-07-22T11:00:00Z',
    location: 'Community Music Hall',
    price: 15.00,
    imageUrl: 'https://picsum.photos/seed/vinyl/600/400',
    description: 'Hunt for rare LPs and vintage clothing. A paradise for collectors and enthusiasts of all things retro, with live DJ sets playing classic tunes.'
  },
  {
    id: 'EVT010',
    title: 'Sunset Yoga & Meditation',
    date: '2024-09-30T17:30:00Z',
    location: 'Serenity Beach',
    price: 30.00,
    imageUrl: 'https://picsum.photos/seed/yoga/600/400',
    description: 'Unwind and connect with nature. A guided yoga and meditation session on the beach as the sun sets over the ocean. All skill levels welcome.'
  },
  {
    id: 'EVT011',
    title: 'Gourmet Street Food Gala',
    date: '2023-06-15T18:00:00Z',
    location: 'The Old Warehouse District',
    price: 85.00,
    imageUrl: 'https://picsum.photos/seed/gourmet/600/400',
    description: 'Experience an elevated take on street food. Top chefs transform local ingredients into culinary masterpieces from their food trucks.'
  },
  {
    id: 'EVT012',
    title: 'Historical Downtown Ghost Tour',
    date: '2024-10-31T20:00:00Z',
    location: 'Old Town Square',
    price: 45.00,
    imageUrl: 'https://picsum.photos/seed/ghost/600/400',
    description: 'A spooky and informative walking tour exploring the haunted history and legends of the city\'s oldest landmarks. Not for the faint of heart!'
  }
];

const EVENTS_TO_DISPLAY = 6;

// Function to shuffle array to simulate a real data refresh
const shuffleArray = (array: Event[]) => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const App: React.FC = () => {
  const [events, setEvents] = useState<Event[]>(() => shuffleArray(MOCK_EVENTS).slice(0, EVENTS_TO_DISPLAY));
  const [purchasedTicket, setPurchasedTicket] = useState<Ticket | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [view, setView] = useState<'events' | 'ticket'>('events');
  const [dateFilter, setDateFilter] = useState<string>('all');
  const [priceFilter, setPriceFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const handleBuyTicket = useCallback(async (event: Event) => {
    setIsLoading(true);
    
    try {
      // Generate a personalized confirmation message with Gemini
      const prompt = `Generate a short, fun, one-sentence confirmation message for a user who just bought a ticket for the event: "${event.title}". Keep it under 150 characters. For example: "Get ready to rock out at Starlight Music Festival!" or "Your journey into the future of tech at InnovateX awaits!".`;
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });
      const confirmationMessage = response.text.trim();

      const ticketId = `TKT-${Date.now()}`;
      const newTicket: Ticket = {
        id: ticketId,
        eventId: event.id,
        eventName: event.title,
        eventDate: event.date,
        eventLocation: event.location,
        purchaseDate: new Date().toISOString(),
        qrCodeData: JSON.stringify({
          ticketId: ticketId,
          eventId: event.id,
          eventName: event.title,
          eventDate: event.date,
          attendee: 'Guest'
        }),
        confirmationMessage: confirmationMessage,
      };
      setPurchasedTicket(newTicket);
      setView('ticket');

    } catch (error) {
      console.error("Failed to generate ticket confirmation:", error);
      // Fallback for when AI fails
      const ticketId = `TKT-${Date.now()}`;
      const newTicket: Ticket = {
        id: ticketId,
        eventId: event.id,
        eventName: event.title,
        eventDate: event.date,
        eventLocation: event.location,
        purchaseDate: new Date().toISOString(),
        qrCodeData: JSON.stringify({
          ticketId: ticketId,
          eventId: event.id,
          eventName: event.title,
          eventDate: event.date,
          attendee: 'Guest'
        }),
        confirmationMessage: "You're all set! Get ready for an amazing experience.",
      };
      setPurchasedTicket(newTicket);
      setView('ticket');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleCloseTicket = useCallback(() => {
    setView('events');
    // We delay clearing the ticket to allow for a smooth transition out
    setTimeout(() => setPurchasedTicket(null), 300);
  }, []);

  const handleReloadEvents = useCallback(() => {
    setIsLoading(true);
    setTimeout(() => {
      setEvents(shuffleArray(MOCK_EVENTS).slice(0, EVENTS_TO_DISPLAY));
      setIsLoading(false);
    }, 700); // Simulate network delay
  }, []);

  const filteredEvents = useMemo(() => {
    const now = new Date();
    const lowercasedQuery = searchQuery.toLowerCase();

    return events.filter(event => {
      // Search query filtering
      if (lowercasedQuery && 
          !event.title.toLowerCase().includes(lowercasedQuery) && 
          !event.description.toLowerCase().includes(lowercasedQuery)) {
        return false;
      }

      // Date filtering
      const eventDate = new Date(event.date);
      if (dateFilter === 'upcoming' && eventDate < now) {
        return false;
      }
      if (dateFilter === 'past' && eventDate >= now) {
        return false;
      }

      // Price filtering
      switch (priceFilter) {
        case 'under-50':
          if (event.price >= 50) return false;
          break;
        case '50-100':
          if (event.price < 50 || event.price > 100) return false;
          break;
        case 'over-100':
          if (event.price <= 100) return false;
          break;
        default: // 'all'
          break;
      }

      return true;
    });
  }, [events, dateFilter, priceFilter, searchQuery]);

  const PriceFilterButton: React.FC<{ value: string; label: string }> = ({ value, label }) => (
    <button
        onClick={() => setPriceFilter(value)}
        className={`font-semibold py-2 px-4 rounded-full transition-all duration-300 text-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-indigo-500 ${
            priceFilter === value ? 'bg-indigo-600 text-white shadow-lg' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
        }`}
    >
        {label}
    </button>
  );

  return (
    <div className="min-h-screen flex flex-col">
      <Header onReloadEvents={handleReloadEvents} isLoading={isLoading} />
      <main className="container mx-auto px-4 py-8 flex-grow">
        {isLoading && <Spinner />}
        
        <div className={`transition-opacity duration-500 ${view === 'events' ? 'opacity-100' : 'opacity-0 hidden'}`}>
            <h1 className="text-5xl font-extrabold mb-8 text-white tracking-tight text-center">Find Your Next Experience</h1>
            
            {/* Filter Controls */}
            <div className="bg-slate-800/60 backdrop-blur-sm p-4 rounded-xl mb-10 flex flex-col sm:flex-row sm:items-center gap-6 flex-wrap shadow-lg border border-slate-700">
                <div className="relative flex-grow sm:flex-grow-0 sm:w-64">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <svg className="w-5 h-5 text-slate-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                    </div>
                    <input
                        type="text"
                        placeholder="Search events..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="bg-slate-700 border border-slate-600 text-white text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block w-full pl-10 p-2.5"
                        aria-label="Search events by title or description"
                    />
                </div>
                <div className="flex items-center gap-3">
                    <label htmlFor="date-filter" className="font-semibold text-slate-300 whitespace-nowrap">Date:</label>
                    <select
                        id="date-filter"
                        value={dateFilter}
                        onChange={(e) => setDateFilter(e.target.value)}
                        className="bg-slate-700 border border-slate-600 text-white text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block w-full p-2.5"
                    >
                        <option value="all">All</option>
                        <option value="upcoming">Upcoming</option>
                        <option value="past">Past</option>
                    </select>
                </div>
                <div className="flex items-center gap-3">
                    <span className="font-semibold text-slate-300 whitespace-nowrap">Price:</span>
                    <div className="flex items-center gap-2 flex-wrap">
                        <PriceFilterButton value="all" label="All" />
                        <PriceFilterButton value="under-50" label="< $50" />
                        <PriceFilterButton value="50-100" label="$50-$100" />
                        <PriceFilterButton value="over-100" label="> $100" />
                    </div>
                </div>
            </div>

            {filteredEvents.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {filteredEvents.map((event, index) => (
                        <EventCard key={event.id} event={event} onBuyTicket={handleBuyTicket} index={index} />
                    ))}
                </div>
            ) : (
                <div className="text-center py-16 bg-slate-800/50 rounded-lg">
                    <p className="text-slate-400 text-lg">No events match your current filters.</p>
                </div>
            )}
        </div>
        
        {view === 'ticket' && purchasedTicket && (
          <div className="transition-opacity duration-500 opacity-100">
            <TicketView ticket={purchasedTicket} onClose={handleCloseTicket} />
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default App;