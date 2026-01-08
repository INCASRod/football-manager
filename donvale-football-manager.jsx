import React, { useState, useEffect, useRef } from 'react';
import { Calendar, Users, Shield, Download, Plus, Edit2, Trash2, Save, X, Image as ImageIcon } from 'lucide-react';
import html2canvas from 'html2canvas';

const DonvaleFootballManager = () => {
  const [isAdmin, setIsAdmin] = useState(false);
  const [activeTab, setActiveTab] = useState('roster');
  const [selectedTeam, setSelectedTeam] = useState('all');
  const [selectedMatch, setSelectedMatch] = useState(null);
  const formationRef = useRef(null);

  // Player roster
  const [players, setPlayers] = useState([
    { id: 1, name: 'Reuben Chew', team: 'Cavaliers', preferred: 'Cavaliers', flex: true, number: 7 },
    { id: 2, name: 'Matt Altmann', team: 'Cavaliers', preferred: 'Cavaliers', flex: true, number: 10 },
    { id: 3, name: 'Nick Hughes', team: 'Cavaliers', preferred: 'Cavaliers', flex: false, number: 4 },
    { id: 4, name: 'Duan Ziegelaar', team: 'Cannons', preferred: 'Cannons', flex: true, number: 25 },
    { id: 5, name: 'Lennard Low', team: 'Cavaliers', preferred: 'Cavaliers', flex: false, number: 5 },
    { id: 6, name: 'Joshua Parish', team: 'Cannons', preferred: 'Cannons', flex: false, number: 11 },
  ]);

  // Matches
  const [matches, setMatches] = useState([
    {
      id: 1,
      team: 'Cavaliers',
      date: '2026-02-28',
      time: '10:00',
      opponent: 'St Kilda Warriors',
      venue: 'Home',
      availability: {}
    },
    {
      id: 2,
      team: 'Cannons',
      date: '2026-04-11',
      time: '14:00',
      opponent: 'Brunswick Lions',
      venue: 'Away',
      availability: {}
    },
    {
      id: 3,
      team: 'Cavaliers',
      date: '2026-04-18',
      time: '10:00',
      opponent: 'Northcote Tigers',
      venue: 'Home',
      availability: {}
    }
  ]);

  // Formation state
  const [formations, setFormations] = useState({
    Cavaliers: {
      system: '4-4-2',
      starters: {
        GK: null,
        LB: null, CB1: null, CB2: null, RB: null,
        LM: null, CM1: null, CM2: null, RM: null,
        ST1: null, ST2: null
      },
      subs: [null, null, null, null, null]
    },
    Cannons: {
      system: '4-3-3',
      starters: {
        GK: null,
        LB: null, CB1: null, CB2: null, RB: null,
        LM: null, CM: null, RM: null,
        LW: null, ST: null, RW: null
      },
      subs: [null, null, null, null, null]
    }
  });

  const [editingPlayer, setEditingPlayer] = useState(null);
  const [showPlayerForm, setShowPlayerForm] = useState(false);

  // Load from localStorage
  useEffect(() => {
    const savedPlayers = localStorage.getItem('donvalePlayers');
    const savedMatches = localStorage.getItem('donvaleMatches');
    const savedFormations = localStorage.getItem('donvaleFormations');
    
    if (savedPlayers) setPlayers(JSON.parse(savedPlayers));
    if (savedMatches) setMatches(JSON.parse(savedMatches));
    if (savedFormations) setFormations(JSON.parse(savedFormations));
  }, []);

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem('donvalePlayers', JSON.stringify(players));
  }, [players]);

  useEffect(() => {
    localStorage.setItem('donvaleMatches', JSON.stringify(matches));
  }, [matches]);

  useEffect(() => {
    localStorage.setItem('donvaleFormations', JSON.stringify(formations));
  }, [formations]);

  const formationLayouts = {
    '4-4-2': ['GK', 'LB', 'CB1', 'CB2', 'RB', 'LM', 'CM1', 'CM2', 'RM', 'ST1', 'ST2'],
    '4-3-3': ['GK', 'LB', 'CB1', 'CB2', 'RB', 'LM', 'CM', 'RM', 'LW', 'ST', 'RW'],
    '3-5-2': ['GK', 'CB1', 'CB2', 'CB3', 'LWB', 'CM1', 'CM2', 'CM3', 'RWB', 'ST1', 'ST2'],
    '4-2-3-1': ['GK', 'LB', 'CB1', 'CB2', 'RB', 'CDM1', 'CDM2', 'LM', 'CAM', 'RM', 'ST']
  };

  const addPlayer = () => {
    const newPlayer = {
      id: Date.now(),
      name: '',
      team: 'Cavaliers',
      preferred: 'Cavaliers',
      flex: false,
      number: null
    };
    setEditingPlayer(newPlayer);
    setShowPlayerForm(true);
  };

  const savePlayer = () => {
    if (!editingPlayer.name) {
      alert('Please enter a player name');
      return;
    }

    if (editingPlayer.id > 1000) {
      setPlayers([...players, editingPlayer]);
    } else {
      setPlayers(players.map(p => p.id === editingPlayer.id ? editingPlayer : p));
    }
    setShowPlayerForm(false);
    setEditingPlayer(null);
  };

  const deletePlayer = (playerId) => {
    if (confirm('Are you sure you want to remove this player?')) {
      setPlayers(players.filter(p => p.id !== playerId));
    }
  };

  const addMatch = () => {
    const newMatch = {
      id: Date.now(),
      team: 'Cavaliers',
      date: '',
      time: '',
      opponent: '',
      venue: 'Home',
      availability: {}
    };
    setMatches([...matches, newMatch]);
  };

  const updateMatch = (matchId, field, value) => {
    setMatches(matches.map(m => 
      m.id === matchId ? { ...m, [field]: value } : m
    ));
  };

  const deleteMatch = (matchId) => {
    if (confirm('Delete this match?')) {
      setMatches(matches.filter(m => m.id !== matchId));
    }
  };

  const markAvailability = (matchId, playerName, status) => {
    setMatches(matches.map(match => {
      if (match.id === matchId) {
        return {
          ...match,
          availability: {
            ...match.availability,
            [playerName]: status
          }
        };
      }
      return match;
    }));
  };

  const getAvailablePlayers = (match) => {
    const teamPlayers = players.filter(p => 
      p.team === match.team || (p.flex && p.preferred !== match.team)
    );
    return teamPlayers.filter(p => match.availability[p.name] === 'available');
  };

  const assignPosition = (team, position, player) => {
    setFormations({
      ...formations,
      [team]: {
        ...formations[team],
        starters: {
          ...formations[team].starters,
          [position]: player
        }
      }
    });
  };

  const assignSub = (team, index, player) => {
    const newSubs = [...formations[team].subs];
    newSubs[index] = player;
    setFormations({
      ...formations,
      [team]: {
        ...formations[team],
        subs: newSubs
      }
    });
  };

  const changeFormation = (team, newFormation) => {
    const newPositions = formationLayouts[newFormation].reduce((acc, pos) => {
      acc[pos] = null;
      return acc;
    }, {});
    
    setFormations({
      ...formations,
      [team]: {
        system: newFormation,
        starters: newPositions,
        subs: [null, null, null, null, null]
      }
    });
  };

  const exportFormation = async (team) => {
    if (!formationRef.current) return;
    
    try {
      const canvas = await html2canvas(formationRef.current, {
        backgroundColor: '#16a34a',
        scale: 2
      });
      
      const link = document.createElement('a');
      link.download = `${team}-formation-${new Date().toISOString().split('T')[0]}.png`;
      link.href = canvas.toDataURL();
      link.click();
    } catch (error) {
      console.error('Export failed:', error);
      alert('Failed to export formation');
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-AU', { weekday: 'short', day: 'numeric', month: 'short' });
  };

  const getTeamColor = (team) => {
    return team === 'Cavaliers' ? 'blue' : 'orange';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      <div className="max-w-7xl mx-auto p-4">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-800">Donvale Football Club</h1>
              <p className="text-gray-600">Cavaliers & Cannons Manager</p>
            </div>
            
            <button
              onClick={() => setIsAdmin(!isAdmin)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition ${
                isAdmin 
                  ? 'bg-red-600 text-white hover:bg-red-700' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              <Shield className="w-4 h-4" />
              {isAdmin ? 'Admin Mode' : 'Player Mode'}
            </button>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => setActiveTab('roster')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition ${
                activeTab === 'roster'
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Users className="w-4 h-4" />
              Player Roster
            </button>
            <button
              onClick={() => setActiveTab('schedule')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition ${
                activeTab === 'schedule'
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Calendar className="w-4 h-4" />
              Match Schedule
            </button>
            <button
              onClick={() => setActiveTab('formations')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition ${
                activeTab === 'formations'
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Shield className="w-4 h-4" />
              Formations
            </button>
          </div>
        </div>

        {/* Player Roster */}
        {activeTab === 'roster' && (
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-4">
                <h2 className="text-2xl font-bold text-gray-800">Player Roster</h2>
                <select
                  value={selectedTeam}
                  onChange={(e) => setSelectedTeam(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="all">All Teams</option>
                  <option value="Cavaliers">Cavaliers</option>
                  <option value="Cannons">Cannons</option>
                </select>
              </div>
              {isAdmin && (
                <button
                  onClick={addPlayer}
                  className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                >
                  <Plus className="w-4 h-4" />
                  Add Player
                </button>
              )}
            </div>

            {/* Team Summary */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-blue-50 p-4 rounded-lg">
                <h3 className="text-lg font-bold text-blue-900">Cavaliers</h3>
                <p className="text-3xl font-bold text-blue-600">
                  {players.filter(p => p.team === 'Cavaliers').length}
                </p>
                <p className="text-sm text-blue-700">players</p>
              </div>
              <div className="bg-orange-50 p-4 rounded-lg">
                <h3 className="text-lg font-bold text-orange-900">Cannons</h3>
                <p className="text-3xl font-bold text-orange-600">
                  {players.filter(p => p.team === 'Cannons').length}
                </p>
                <p className="text-sm text-orange-700">players</p>
              </div>
            </div>

            {/* Player Table */}
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Number</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Player Name</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Team</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Preferred</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Flex</th>
                    {isAdmin && <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {players
                    .filter(p => selectedTeam === 'all' || p.team === selectedTeam)
                    .map(player => (
                      <tr key={player.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center justify-center w-8 h-8 bg-gray-200 rounded-full font-bold text-sm">
                            {player.number || '-'}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-medium text-gray-900">{player.name}</td>
                        <td className="px-4 py-3">
                          <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                            player.team === 'Cavaliers'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-orange-100 text-orange-800'
                          }`}>
                            {player.team}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-gray-700">{player.preferred}</td>
                        <td className="px-4 py-3">
                          {player.flex ? (
                            <span className="text-green-600 font-medium">Yes</span>
                          ) : (
                            <span className="text-gray-400">No</span>
                          )}
                        </td>
                        {isAdmin && (
                          <td className="px-4 py-3">
                            <div className="flex gap-2">
                              <button
                                onClick={() => {
                                  setEditingPlayer(player);
                                  setShowPlayerForm(true);
                                }}
                                className="p-2 text-blue-600 hover:bg-blue-50 rounded"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => deletePlayer(player.id)}
                                className="p-2 text-red-600 hover:bg-red-50 rounded"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        )}
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Match Schedule */}
        {activeTab === 'schedule' && (
          <div className="space-y-4">
            {isAdmin && (
              <button
                onClick={addMatch}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                <Plus className="w-4 h-4" />
                Add Match
              </button>
            )}

            {matches.map(match => (
              <div key={match.id} className="bg-white rounded-lg shadow-lg p-6">
                {isAdmin ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <select
                        value={match.team}
                        onChange={(e) => updateMatch(match.id, 'team', e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-lg"
                      >
                        <option value="Cavaliers">Cavaliers</option>
                        <option value="Cannons">Cannons</option>
                      </select>
                      
                      <input
                        type="date"
                        value={match.date}
                        onChange={(e) => updateMatch(match.id, 'date', e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-lg"
                      />
                      
                      <input
                        type="time"
                        value={match.time}
                        onChange={(e) => updateMatch(match.id, 'time', e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-lg"
                      />
                      
                      <button
                        onClick={() => deleteMatch(match.id)}
                        className="px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <input
                        type="text"
                        value={match.opponent}
                        onChange={(e) => updateMatch(match.id, 'opponent', e.target.value)}
                        placeholder="Opponent"
                        className="px-3 py-2 border border-gray-300 rounded-lg"
                      />
                      
                      <select
                        value={match.venue}
                        onChange={(e) => updateMatch(match.id, 'venue', e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-lg"
                      >
                        <option value="Home">Home</option>
                        <option value="Away">Away</option>
                      </select>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <div className="flex items-center gap-3">
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                          match.team === 'Cavaliers'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-orange-100 text-orange-800'
                        }`}>
                          {match.team}
                        </span>
                        <h3 className="text-xl font-bold text-gray-800">
                          vs {match.opponent}
                        </h3>
                      </div>
                      <p className="text-gray-600 mt-1">
                        {formatDate(match.date)} at {match.time} • {match.venue}
                      </p>
                    </div>
                  </div>
                )}

                {/* Availability Grid */}
                <div className="mt-6">
                  <h4 className="text-sm font-semibold text-gray-700 mb-3">Player Availability</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {players
                      .filter(p => p.team === match.team || (p.flex && p.preferred !== match.team))
                      .map(player => (
                        <div key={player.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <span className="font-medium text-gray-800">{player.name}</span>
                          <div className="flex gap-2">
                            <button
                              onClick={() => markAvailability(match.id, player.name, 'available')}
                              className={`px-3 py-1 rounded text-sm font-medium transition ${
                                match.availability[player.name] === 'available'
                                  ? 'bg-green-600 text-white'
                                  : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                              }`}
                            >
                              ✓
                            </button>
                            <button
                              onClick={() => markAvailability(match.id, player.name, 'unavailable')}
                              className={`px-3 py-1 rounded text-sm font-medium transition ${
                                match.availability[player.name] === 'unavailable'
                                  ? 'bg-red-600 text-white'
                                  : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                              }`}
                            >
                              ✗
                            </button>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-gray-200">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-gray-700">
                      Available: {getAvailablePlayers(match).length} / {players.filter(p => p.team === match.team || (p.flex && p.preferred !== match.team)).length}
                    </p>
                    {isAdmin && (
                      <button
                        onClick={() => {
                          setSelectedMatch(match);
                          setActiveTab('formations');
                        }}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
                      >
                        Set Formation
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Formation Builder */}
        {activeTab === 'formations' && (
          <div className="space-y-4">
            <div className="flex gap-4">
              <button
                onClick={() => setSelectedTeam('Cavaliers')}
                className={`flex-1 py-3 rounded-lg font-semibold transition ${
                  selectedTeam === 'Cavaliers'
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                Cavaliers Formation
              </button>
              <button
                onClick={() => setSelectedTeam('Cannons')}
                className={`flex-1 py-3 rounded-lg font-semibold transition ${
                  selectedTeam === 'Cannons'
                    ? 'bg-orange-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                Cannons Formation
              </button>
            </div>

            {['Cavaliers', 'Cannons'].filter(team => selectedTeam === 'all' || selectedTeam === team).map(team => (
              <div key={team} className="bg-white rounded-lg shadow-lg p-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-4">
                    <h2 className="text-2xl font-bold text-gray-800">{team}</h2>
                    <select
                      value={formations[team].system}
                      onChange={(e) => changeFormation(team, e.target.value)}
                      className="px-4 py-2 border border-gray-300 rounded-lg"
                    >
                      <option value="4-4-2">4-4-2</option>
                      <option value="4-3-3">4-3-3</option>
                      <option value="3-5-2">3-5-2</option>
                      <option value="4-2-3-1">4-2-3-1</option>
                    </select>
                  </div>
                  
                  <button
                    onClick={() => exportFormation(team)}
                    className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                  >
                    <Download className="w-4 h-4" />
                    Export as Image
                  </button>
                </div>

                {/* Formation Visual */}
                <div ref={formationRef} className="bg-gradient-to-b from-green-700 to-green-500 rounded-lg p-8 min-h-[700px] relative">
                  <div className="absolute top-4 left-1/2 transform -translate-x-1/2 bg-white/90 px-6 py-3 rounded-lg">
                    <h3 className="text-xl font-bold text-gray-800">{team}</h3>
                    <p className="text-sm text-gray-600">{formations[team].system} Formation</p>
                  </div>

                  {/* Pitch markings */}
                  <div className="absolute inset-0 border-2 border-white/30 rounded-lg">
                    <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-32 h-20 border-2 border-white/30 rounded-b-lg"></div>
                    <div className="absolute top-1/2 left-0 right-0 h-px bg-white/30"></div>
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-28 h-28 border-2 border-white/30 rounded-full"></div>
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-2 h-2 bg-white/30 rounded-full"></div>
                  </div>

                  {/* Formation Positions */}
                  <FormationLayout
                    formation={formations[team].system}
                    starters={formations[team].starters}
                    team={team}
                    players={players.filter(p => p.team === team)}
                    onAssign={assignPosition}
                    isAdmin={isAdmin}
                  />
                </div>

                {/* Substitutes */}
                <div className="mt-6">
                  <h4 className="text-lg font-semibold text-gray-800 mb-3">Substitutes</h4>
                  <div className="grid grid-cols-5 gap-3">
                    {formations[team].subs.map((sub, index) => (
                      <SubSlot
                        key={index}
                        index={index}
                        player={sub}
                        team={team}
                        players={players.filter(p => p.team === team)}
                        onAssign={assignSub}
                        isAdmin={isAdmin}
                      />
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Player Form Modal */}
        {showPlayerForm && editingPlayer && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg p-6 max-w-md w-full">
              <h3 className="text-xl font-bold mb-4">
                {editingPlayer.id > 1000 ? 'Add Player' : 'Edit Player'}
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                  <input
                    type="text"
                    value={editingPlayer.name}
                    onChange={(e) => setEditingPlayer({...editingPlayer, name: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    placeholder="Player name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Number</label>
                  <input
                    type="number"
                    value={editingPlayer.number || ''}
                    onChange={(e) => setEditingPlayer({...editingPlayer, number: parseInt(e.target.value)})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    placeholder="Jersey number"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Team</label>
                  <select
                    value={editingPlayer.team}
                    onChange={(e) => setEditingPlayer({...editingPlayer, team: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  >
                    <option value="Cavaliers">Cavaliers</option>
                    <option value="Cannons">Cannons</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Preferred Team</label>
                  <select
                    value={editingPlayer.preferred}
                    onChange={(e) => setEditingPlayer({...editingPlayer, preferred: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  >
                    <option value="Cavaliers">Cavaliers</option>
                    <option value="Cannons">Cannons</option>
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={editingPlayer.flex}
                    onChange={(e) => setEditingPlayer({...editingPlayer, flex: e.target.checked})}
                    className="w-4 h-4"
                  />
                  <label className="text-sm font-medium text-gray-700">Can play for both teams (Flex)</label>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={savePlayer}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                >
                  <Save className="w-4 h-4" />
                  Save
                </button>
                <button
                  onClick={() => {
                    setShowPlayerForm(false);
                    setEditingPlayer(null);
                  }}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                >
                  <X className="w-4 h-4" />
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Formation Layout Component
const FormationLayout = ({ formation, starters, team, players, onAssign, isAdmin }) => {
  const getPositionStyle = (position) => {
    const positions = {
      '4-4-2': {
        GK: 'bottom-8 left-1/2 -translate-x-1/2',
        LB: 'bottom-32 left-[10%]',
        CB1: 'bottom-32 left-[35%]',
        CB2: 'bottom-32 right-[35%]',
        RB: 'bottom-32 right-[10%]',
        LM: 'top-[45%] left-[10%]',
        CM1: 'top-[45%] left-[35%]',
        CM2: 'top-[45%] right-[35%]',
        RM: 'top-[45%] right-[10%]',
        ST1: 'top-20 left-[35%]',
        ST2: 'top-20 right-[35%]'
      },
      '4-3-3': {
        GK: 'bottom-8 left-1/2 -translate-x-1/2',
        LB: 'bottom-32 left-[10%]',
        CB1: 'bottom-32 left-[35%]',
        CB2: 'bottom-32 right-[35%]',
        RB: 'bottom-32 right-[10%]',
        LM: 'top-[45%] left-[15%]',
        CM: 'top-[45%] left-1/2 -translate-x-1/2',
        RM: 'top-[45%] right-[15%]',
        LW: 'top-20 left-[15%]',
        ST: 'top-20 left-1/2 -translate-x-1/2',
        RW: 'top-20 right-[15%]'
      },
      '3-5-2': {
        GK: 'bottom-8 left-1/2 -translate-x-1/2',
        CB1: 'bottom-32 left-[20%]',
        CB2: 'bottom-32 left-1/2 -translate-x-1/2',
        CB3: 'bottom-32 right-[20%]',
        LWB: 'top-[45%] left-[5%]',
        CM1: 'top-[45%] left-[25%]',
        CM2: 'top-[45%] left-1/2 -translate-x-1/2',
        CM3: 'top-[45%] right-[25%]',
        RWB: 'top-[45%] right-[5%]',
        ST1: 'top-20 left-[35%]',
        ST2: 'top-20 right-[35%]'
      },
      '4-2-3-1': {
        GK: 'bottom-8 left-1/2 -translate-x-1/2',
        LB: 'bottom-32 left-[10%]',
        CB1: 'bottom-32 left-[35%]',
        CB2: 'bottom-32 right-[35%]',
        RB: 'bottom-32 right-[10%]',
        CDM1: 'top-[52%] left-[35%]',
        CDM2: 'top-[52%] right-[35%]',
        LM: 'top-[35%] left-[10%]',
        CAM: 'top-[35%] left-1/2 -translate-x-1/2',
        RM: 'top-[35%] right-[10%]',
        ST: 'top-20 left-1/2 -translate-x-1/2'
      }
    };
    
    return positions[formation][position] || 'left-1/2 top-1/2';
  };

  return (
    <div className="relative z-10 h-full">
      {Object.keys(starters).map(position => (
        <div key={position} className={`absolute transform ${getPositionStyle(position)}`}>
          <PositionSlot
            position={position}
            player={starters[position]}
            team={team}
            players={players}
            onAssign={onAssign}
            isAdmin={isAdmin}
          />
        </div>
      ))}
    </div>
  );
};

// Position Slot Component
const PositionSlot = ({ position, player, team, players, onAssign, isAdmin }) => {
  const [isOpen, setIsOpen] = useState(false);

  const getPlayerNumber = (playerName) => {
    const p = players.find(pl => pl.name === playerName);
    return p?.number;
  };

  return (
    <div className="relative">
      <button
        onClick={() => isAdmin && setIsOpen(!isOpen)}
        disabled={!isAdmin}
        className={`w-24 h-24 bg-white/95 backdrop-blur rounded-full shadow-lg flex flex-col items-center justify-center transition group ${
          isAdmin ? 'hover:bg-white cursor-pointer' : 'cursor-default'
        }`}
      >
        <span className="text-xs font-bold text-gray-600">{position}</span>
        {player ? (
          <>
            <span className="text-2xl font-bold text-gray-800 my-1">{getPlayerNumber(player) || '?'}</span>
            <span className="text-xs text-center px-2 truncate w-full font-medium">{player.split(' ')[0]}</span>
          </>
        ) : (
          <span className="text-xs mt-1 text-gray-400">Empty</span>
        )}
      </button>

      {isOpen && isAdmin && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute z-50 mt-2 bg-white rounded-lg shadow-xl border border-gray-200 max-h-60 overflow-y-auto min-w-[200px]">
            <button
              onClick={() => {
                onAssign(team, position, null);
                setIsOpen(false);
              }}
              className="w-full px-4 py-2 text-left text-sm hover:bg-gray-100 text-red-600 border-b"
            >
              Clear position
            </button>
            {players.map(p => (
              <button
                key={p.id}
                onClick={() => {
                  onAssign(team, position, p.name);
                  setIsOpen(false);
                }}
                className="w-full px-4 py-2 text-left text-sm hover:bg-gray-100 flex items-center gap-2"
              >
                <span className="font-bold text-gray-600 min-w-[24px]">{p.number || '-'}</span>
                <span>{p.name}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

// Sub Slot Component
const SubSlot = ({ index, player, team, players, onAssign, isAdmin }) => {
  const [isOpen, setIsOpen] = useState(false);

  const getPlayerNumber = (playerName) => {
    const p = players.find(pl => pl.name === playerName);
    return p?.number;
  };

  return (
    <div className="relative">
      <button
        onClick={() => isAdmin && setIsOpen(!isOpen)}
        disabled={!isAdmin}
        className={`w-full h-20 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300 flex flex-col items-center justify-center transition ${
          isAdmin ? 'hover:bg-gray-100 hover:border-gray-400 cursor-pointer' : 'cursor-default'
        }`}
      >
        {player ? (
          <>
            <span className="text-xl font-bold text-gray-800">{getPlayerNumber(player) || '?'}</span>
            <span className="text-xs text-center truncate w-full px-2">{player}</span>
          </>
        ) : (
          <span className="text-sm text-gray-400">Sub {index + 1}</span>
        )}
      </button>

      {isOpen && isAdmin && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute z-50 mt-2 bg-white rounded-lg shadow-xl border border-gray-200 max-h-60 overflow-y-auto min-w-[200px]">
            <button
              onClick={() => {
                onAssign(team, index, null);
                setIsOpen(false);
              }}
              className="w-full px-4 py-2 text-left text-sm hover:bg-gray-100 text-red-600 border-b"
            >
              Clear sub
            </button>
            {players.map(p => (
              <button
                key={p.id}
                onClick={() => {
                  onAssign(team, index, p.name);
                  setIsOpen(false);
                }}
                className="w-full px-4 py-2 text-left text-sm hover:bg-gray-100 flex items-center gap-2"
              >
                <span className="font-bold text-gray-600 min-w-[24px]">{p.number || '-'}</span>
                <span>{p.name}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default DonvaleFootballManager;
