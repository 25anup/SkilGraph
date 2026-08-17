import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import CandidateCard from '../components/CandidateCard';
import LoadingState from '../components/LoadingState';
import ErrorState from '../components/ErrorState';
import EmptyState from '../components/EmptyState';
import { Search, Users } from 'lucide-react';

export default function Candidates({ setActivePage, setSelectedCandidateId }) {
  const [candidates, setCandidates] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchCandidates = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getCandidates();
      setCandidates(data);
    } catch (err) {
      setError('Unable to fetch candidates from database. Connection issue.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCandidates();
  }, []);

  const handleCardClick = (id) => {
    setSelectedCandidateId(id);
    setActivePage('candidate-details');
  };

  // Filter candidates by search query
  const filteredCandidates = candidates.filter(cand => 
    cand.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cand.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cand.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <LoadingState message="Loading candidates list..." type="spinner" />;
  if (error) return <ErrorState message={error} onRetry={fetchCandidates} />;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header and Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2 text-brand-400">
            <Users className="w-5 h-5" />
            <h1 className="text-2xl font-black tracking-tight text-white">Candidates Directory</h1>
          </div>
          <p className="text-sm text-dark-400">
            Explore candidates and evaluate profiles for role alignments.
          </p>
        </div>
        
        {/* Search input */}
        <div className="relative max-w-sm w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-dark-500" />
          <input
            type="text"
            placeholder="Search candidates by name or title..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-dark-900 border border-dark-800 text-white rounded-xl pl-10 pr-4 py-2.5 text-sm outline-none placeholder-dark-500 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all"
          />
        </div>
      </div>

      {filteredCandidates.length === 0 ? (
        <EmptyState 
          title="No Candidates Found" 
          message={searchTerm ? `No candidate profiles match the search "${searchTerm}".` : 'The database contains no candidate profiles.'}
          suggestion={searchTerm ? 'Try adjusting your search criteria.' : 'Please seed the database.'}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCandidates.map((cand) => (
            <CandidateCard 
              key={cand.id} 
              candidate={cand} 
              onClick={handleCardClick} 
            />
          ))}
        </div>
      )}
    </div>
  );
}
