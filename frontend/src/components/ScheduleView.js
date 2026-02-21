import React, { useState, useEffect } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';

const ScheduleView = () => {
  const [date, setDate] = useState(new Date());
  const [events, setEvents] = useState([]);

  useEffect(() => {
    loadSchedule();
  }, []);

  const loadSchedule = () => {
    const saved = JSON.parse(localStorage.getItem('irrigationPlans') || '[]');
    const events = saved.map(plan => ({
      date: new Date(plan.nextIrrigation || plan.date),
      title: `${plan.crop} - ${plan.waterAmount}L/m??`,
      crop: plan.crop,
      water: plan.waterAmount,
      area: plan.area
    }));
    setEvents(events);
  };

  const tileContent = ({ date, view }) => {
    if (view === 'month') {
      const event = events.find(e => 
        e.date.toDateString() === date.toDateString()
      );
      return event ? (
        <div style={{
          backgroundColor: '#4CAF50',
          color: 'white',
          borderRadius: '50%',
          width: '20px',
          height: '20px',
          margin: '0 auto',
          fontSize: '12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          ????
        </div>
      ) : null;
    }
  };

  const selectedDateEvents = events.filter(e => 
    e.date.toDateString() === date.toDateString()
  );

  return (
    <div style={styles.container}>
      <h1>Irrigation Schedule</h1>
      
      <div style={styles.grid}>
        <div style={styles.calendarCard}>
          <Calendar
            onChange={setDate}
            value={date}
            tileContent={tileContent}
          />
          <div style={styles.legend}>
            <div style={styles.legendItem}>
              <span style={{...styles.dot, backgroundColor: '#4CAF50'}}></span>
              <span>Irrigation Day</span>
            </div>
          </div>
        </div>

        <div style={styles.eventsCard}>
          <h2>Schedule for {date.toLocaleDateString()}</h2>
          {selectedDateEvents.length > 0 ? (
            selectedDateEvents.map((event, index) => (
              <div key={index} style={styles.eventItem}>
                <h3>{event.title}</h3>
                <p>Area: {event.area}m?? ??? Total Water: {event.water * event.area}L</p>
                <button 
                  style={styles.completeBtn}
                  onClick={() => alert('Marked as completed!')}
                >
                  ??? Mark Complete
                </button>
              </div>
            ))
          ) : (
            <p style={styles.noEvents}>No irrigation scheduled for this day</p>
          )}
        </div>
      </div>

      <div style={styles.upcomingCard}>
        <h2>Upcoming Irrigations</h2>
        <div style={styles.upcomingGrid}>
          {events
            .filter(e => e.date > new Date())
            .sort((a, b) => a.date - b.date)
            .slice(0, 5)
            .map((event, index) => (
              <div key={index} style={styles.upcomingItem}>
                <div style={styles.upcomingDate}>
                  {event.date.toLocaleDateString()}
                </div>
                <div style={styles.upcomingDetails}>
                  <strong>{event.crop}</strong> - {event.water}L/m??
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    padding: '20px',
    maxWidth: '1200px',
    margin: '0 auto'
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '20px',
    marginBottom: '30px'
  },
  calendarCard: {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '10px',
    boxShadow: '0 2px 5px rgba(0,0,0,0.1)'
  },
  eventsCard: {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '10px',
    boxShadow: '0 2px 5px rgba(0,0,0,0.1)'
  },
  legend: {
    marginTop: '20px',
    display: 'flex',
    gap: '20px'
  },
  legendItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },
  dot: {
    width: '12px',
    height: '12px',
    borderRadius: '50%'
  },
  eventItem: {
    backgroundColor: '#f5f5f5',
    padding: '15px',
    borderRadius: '5px',
    marginBottom: '10px'
  },
  completeBtn: {
    backgroundColor: '#4CAF50',
    color: 'white',
    border: 'none',
    padding: '8px 16px',
    borderRadius: '5px',
    cursor: 'pointer',
    marginTop: '10px'
  },
  noEvents: {
    textAlign: 'center',
    color: '#999',
    padding: '40px'
  },
  upcomingCard: {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '10px',
    boxShadow: '0 2px 5px rgba(0,0,0,0.1)'
  },
  upcomingGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '15px',
    marginTop: '20px'
  },
  upcomingItem: {
    backgroundColor: '#e8f5e9',
    padding: '15px',
    borderRadius: '5px',
    textAlign: 'center'
  },
  upcomingDate: {
    fontWeight: 'bold',
    color: '#2E7D32',
    marginBottom: '5px'
  },
  upcomingDetails: {
    fontSize: '14px'
  }
};

export default ScheduleView;
