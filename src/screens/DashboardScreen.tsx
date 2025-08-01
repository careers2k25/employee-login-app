import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Dimensions,
} from 'react-native';
import {StackNavigationProp} from '@react-navigation/stack';
import {RouteProp} from '@react-navigation/native';

const {width} = Dimensions.get('window');

type RootStackParamList = {
  Login: undefined;
  Dashboard: {employeeId: string};
  LeaveBalance: undefined;
  LeaveRequest: undefined;
};

type DashboardScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Dashboard'>;
type DashboardScreenRouteProp = RouteProp<RootStackParamList, 'Dashboard'>;

interface Props {
  navigation: DashboardScreenNavigationProp;
  route: DashboardScreenRouteProp;
}

const DashboardScreen: React.FC<Props> = ({route, navigation}) => {
  const {employeeId} = route.params;
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isWorking, setIsWorking] = useState(false);
  const [workingTime, setWorkingTime] = useState('00:00:00');
  const [checkInTime, setCheckInTime] = useState('--:--');

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const getGreeting = (): string => {
    const hour = currentTime.getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const formatTime = (date: Date): string => {
    return date.toLocaleTimeString('en-US', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatDate = (date: Date): string => {
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const handleCheckIn = (): void => {
    setIsWorking(true);
    setCheckInTime(formatTime(currentTime));
    Alert.alert('Success', 'You have successfully checked in!');
  };

  const handleCheckOut = (): void => {
    setIsWorking(false);
    Alert.alert('Success', 'You have successfully checked out!');
  };

  const handleLogout = (): void => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Logout',
          onPress: () => navigation.replace('Login'),
        },
      ]
    );
  };

  const handleLeavePress = (): void => {
    navigation.navigate('LeaveBalance');
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header with Greeting */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View style={styles.greetingSection}>
            <Text style={styles.greeting}>{getGreeting()}</Text>
            <Text style={styles.employeeName}>Bhuvan</Text>
            <Text style={styles.designation}>Senior Developer</Text>
            <Text style={styles.dateTime}>
              {formatDate(currentTime)} - {formatTime(currentTime)}
            </Text>
          </View>
          <TouchableOpacity style={styles.profileIcon}>
            <Text style={styles.profileIconText}>👤</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Working Status Card */}
      <View style={styles.workingCard}>
        <View style={styles.statusRow}>
          <View style={styles.statusIndicator}>
            <View style={[styles.statusDot, {backgroundColor: isWorking ? '#4CAF50' : '#FF5722'}]} />
            <Text style={styles.statusText}>{isWorking ? 'Working' : 'Not Working'}</Text>
          </View>
        </View>

        <Text style={styles.workingTimeLabel}>Working Time</Text>
        <Text style={styles.workingTime}>{workingTime}</Text>

        <View style={styles.checkInInfo}>
          <Text style={styles.checkInLabel}>Check In: {checkInTime}</Text>
          <Text style={styles.targetTime}>Target: 9:30 AM - 4:00 PM</Text>
        </View>

        <View style={styles.buttonRow}>
          <TouchableOpacity 
            style={[styles.checkButton, styles.checkInButton]} 
            onPress={handleCheckIn}
            disabled={isWorking}
          >
            <Text style={styles.checkButtonText}>Check In</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.checkButton, styles.checkOutButton]} 
            onPress={handleCheckOut}
            disabled={!isWorking}
          >
            <Text style={styles.checkOutButtonText}>Check Out</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Stats Cards */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statIcon}>⏰</Text>
          <Text style={styles.statLabel}>Total Hours</Text>
          <Text style={styles.statValue}>0 hrs</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statIcon}>📅</Text>
          <Text style={styles.statLabel}>This Week</Text>
          <Text style={styles.statValue}>0 hrs</Text>
        </View>
      </View>

      {/* Navigation Menu */}
      <View style={styles.menuContainer}>
        <TouchableOpacity style={styles.menuItem} onPress={handleLeavePress}>
          <Text style={styles.menuIcon}>🏖️</Text>
          <Text style={styles.menuText}>Leave</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuItem}>
          <Text style={styles.menuIcon}>📊</Text>
          <Text style={styles.menuText}>Reports</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuItem}>
          <Text style={styles.menuIcon}>👥</Text>
          <Text style={styles.menuText}>Team</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuItem} onPress={handleLogout}>
          <Text style={styles.menuIcon}>🚪</Text>
          <Text style={styles.menuText}>Logout</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    backgroundColor: '#6366f1',
    paddingHorizontal: 20,
    paddingVertical: 30,
    paddingTop: 50,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  greetingSection: {
    flex: 1,
  },
  greeting: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 8,
  },
  employeeName: {
    fontSize: 20,
    fontWeight: '600',
    color: 'white',
    marginBottom: 4,
  },
  designation: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 8,
  },
  dateTime: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
  },
  profileIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileIconText: {
    fontSize: 24,
    color: 'white',
  },
  workingCard: {
    backgroundColor: 'white',
    marginHorizontal: 20,
    marginTop: -20,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  statusRow: {
    marginBottom: 20,
  },
  statusIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  statusText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
  },
  workingTimeLabel: {
    fontSize: 16,
    color: '#64748b',
    marginBottom: 8,
  },
  workingTime: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 20,
  },
  checkInInfo: {
    marginBottom: 20,
  },
  checkInLabel: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 4,
  },
  targetTime: {
    fontSize: 14,
    color: '#64748b',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  checkButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  checkInButton: {
    backgroundColor: '#10b981',
  },
  checkOutButton: {
    backgroundColor: '#e5e7eb',
  },
  checkButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  checkOutButtonText: {
    color: '#6b7280',
    fontSize: 16,
    fontWeight: '600',
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingTop: 20,
    justifyContent: 'space-between',
  },
  statCard: {
    backgroundColor: 'white',
    flex: 1,
    marginHorizontal: 8,
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  statIcon: {
    fontSize: 32,
    marginBottom: 12,
  },
  statLabel: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 8,
    textAlign: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  menuContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 20,
    justifyContent: 'space-around',
  },
  menuItem: {
    alignItems: 'center',
    padding: 16,
  },
  menuIcon: {
    fontSize: 28,
    marginBottom: 8,
  },
  menuText: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '600',
  },
});

export default DashboardScreen;