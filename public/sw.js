self.addEventListener('push', function(event) {
  if (event.data) {
    const data = event.data.json();
    
    const options = {
      body: data.body || 'You have an upcoming Pact deadline. Please complete your check-in!',
      icon: '/mascots/mascot1.png',
      vibrate: [100, 50, 100],
      data: {
        dateOfArrival: Date.now(),
        primaryKey: '2'
      },
      actions: [
        {action: 'explore', title: 'Go to App',
          icon: '/mascots/mascot1.png'},
        {action: 'close', title: 'Close',
          icon: '/mascots/mascot1.png'},
      ]
    };
    
    event.waitUntil(
      self.registration.showNotification(data.title || 'Pact Reminder', options)
    );
  }
});

self.addEventListener('notificationclick', function(event) {
  event.notification.close();

  if (event.action === 'explore') {
    // Open the app or specific pact
    event.waitUntil(
      clients.openWindow('/')
    );
  }
});
