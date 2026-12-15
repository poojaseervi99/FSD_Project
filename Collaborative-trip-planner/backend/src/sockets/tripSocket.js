const setupTripSockets = (io) => {
  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id}`);

    // Join a specific trip room
    socket.on('join_trip', (tripId) => {
      socket.join(tripId);
      console.log(`Socket ${socket.id} joined trip ${tripId}`);
    });

    // Broadcast newly added itinerary item to everyone in the trip
    socket.on('add_activity', ({ tripId, activity }) => {
      io.to(tripId).emit('activity_added', activity);
    });

    // Broadcast live vote updates
    socket.on('vote_activity', ({ tripId, activityId, votes }) => {
      io.to(tripId).emit('activity_voted', { activityId, votes });
    });

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.id}`);
    });
  });
};

export default setupTripSockets;
