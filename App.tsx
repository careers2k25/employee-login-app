import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  Modal,
  Animated,
  Dimensions,
  StatusBar,
  Linking,
  AppState,
} from 'react-native';

const { width, height } = Dimensions.get('window');

interface AttendanceRecord {
  id: number;
  date: string;
  checkIn: string;
  checkInTime: Date;
  checkOut: string | null;
  checkOutTime: Date | null;
  duration: string | null;
  status: string;
}

interface LocationData {
  latitude: number;
  longitude: number;
  address: string;
}

type ScreenType = 'welcome' | 'location' | 'login' | 'dashboard' | 'leave' | 'attendance';

const App = () => {
  const [currentScreen, setCurrentScreen] = useState<ScreenType>('welcome');
  const [employeeId, setEmployeeId] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [loggedInUser, setLoggedInUser] = useState<string>('');
  const [checkInTime, setCheckInTime] = useState<Date | null>(null);
  const [isCheckedIn, setIsCheckedIn] = useState<boolean>(false);
  const [location, setLocation] = useState<LocationData | null>(null);
  const [showCheckoutAlert, setShowCheckoutAlert] = useState<boolean>(false);
  const [checkoutMessage, setCheckoutMessage] = useState<string>('');
  const [checkoutType, setCheckoutType] = useState<string>('');
  const [animatedValue] = useState(new Animated.Value(0));
  const [currentTime, setCurrentTime] = useState<Date>(new Date());
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [totalHours, setTotalHours] = useState<number>(0);
  const [weekHours, setWeekHours] = useState<number>(0);
  const [countdown, setCountdown] = useState<number>(5);

  // Leave form states
  const [selectedLeaveType, setSelectedLeaveType] = useState<string>('Sick Leave');
  const [selectedDuration, setSelectedDuration] = useState<string>('Full Day');
  const [leaveReason, setLeaveReason] = useState<string>('');
  const [customPurpose, setCustomPurpose] = useState<string>('');
  const [showCustomPurpose, setShowCustomPurpose] = useState<boolean>(false);
  const [leaveAnimatedValue] = useState(new Animated.Value(0));
  const [showLeaveSuccessModal, setShowLeaveSuccessModal] = useState<boolean>(false);
  const [leaveSuccessAnimatedValue] = useState(new Animated.Value(0));

  // Work from Home states
  const [showWorkFromHomeModal, setShowWorkFromHomeModal] = useState<boolean>(false);
  const [wfhAnimatedValue] = useState(new Animated.Value(0));
  const [wfhUsername, setWfhUsername] = useState<string>('');
  const [wfhDate, setWfhDate] = useState<string>('');
  const [showWfhSuccessModal, setShowWfhSuccessModal] = useState<boolean>(false);
  const [wfhSuccessAnimatedValue] = useState(new Animated.Value(0));
  const [showDatePicker, setShowDatePicker] = useState<boolean>(false);

  // Work Completed states
  const [showWorkCompletedModal, setShowWorkCompletedModal] = useState<boolean>(false);
  const [workCompletedAnimatedValue] = useState(new Animated.Value(0));

  // Status Confirmation states
  const [showStatusConfirmationModal, setShowStatusConfirmationModal] = useState<boolean>(false);
  const [statusConfirmationAnimatedValue] = useState(new Animated.Value(0));

  // Mock employee credentials
  const mockCredentials: { [key: string]: string } = {
    'EMP001': 'password123',
    'EMP002': 'admin456',
    'demo': 'demo',
    'employee': 'employee',
    'bhuvan': '123456',
  };

  // Hyderabad coordinates
  const HYDERABAD_LAT = 17.385000;
  const HYDERABAD_LNG = 78.486700;

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Listen for app state changes to detect return from external URL
  useEffect(() => {
    const handleAppStateChange = (nextAppState: string) => {
      if (nextAppState === 'active' && currentScreen === 'location') {
        // User returned to app from external URL
        // Instead of automatically showing success, ask user about status
        setTimeout(() => {
          setShowStatusConfirmationModal(true);
          Animated.timing(statusConfirmationAnimatedValue, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }).start();
        }, 500);
      }
    };

    const subscription = AppState?.addEventListener?.('change', handleAppStateChange);
    return () => subscription?.remove?.();
  }, [currentScreen]);

  // Countdown timer for alerts
  useEffect(() => {
    let countdownTimer: NodeJS.Timeout;
    if (showCheckoutAlert && countdown > 0) {
      countdownTimer = setTimeout(() => {
        setCountdown(countdown - 1);
      }, 1000);
    } else if (countdown === 0) {
      setShowCheckoutAlert(false);
      setCountdown(5);
    }
    return () => clearTimeout(countdownTimer);
  }, [showCheckoutAlert, countdown]);

  const getTimeBasedGreeting = (): string => {
    const hour = currentTime.getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const formatTime = (date: Date): string => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    });
  };

  const formatDate = (date: Date): string => {
    return date.toLocaleDateString('en-US', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const formatDurationDetailed = (startTime: Date, endTime: Date): string => {
    if (!startTime || !endTime) return '0h 0m 0s';
    const duration = endTime.getTime() - startTime.getTime();
    const hours = Math.floor(duration / (1000 * 60 * 60));
    const minutes = Math.floor((duration % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((duration % (1000 * 60)) / 1000);
    return `${hours}h ${minutes}m ${seconds}s`;
  };

  const handleGetStarted = (): void => {
    setCurrentScreen('location');
  };

  const handleLocationVerify = (): void => {
    setLocation({
      latitude: HYDERABAD_LAT,
      longitude: HYDERABAD_LNG,
      address: 'Hyderabad, Telangana, India'
    });
    setTimeout(() => {
      setCurrentScreen('login');
    }, 1500);
  };

  const handleLogin = (): void => {
    if (!employeeId || !password) {
      Alert.alert('Error', 'Please enter both Employee ID and Password');
      return;
    }

    setLoading(true);

    setTimeout(() => {
      if (mockCredentials[employeeId] === password) {
        setLoading(false);
        setLoggedInUser(employeeId);
        setCurrentScreen('dashboard');
      } else {
        setLoading(false);
        Alert.alert('Login Failed', 'Invalid Employee ID or Password');
      }
    }, 1000);
  };

  const handleCheckIn = (): void => {
    const now = new Date();
    setCheckInTime(now);
    setIsCheckedIn(true);

    setCheckoutMessage('Check-in Successful!');
    setCheckoutType('checkin');
    setShowCheckoutAlert(true);
    setCountdown(5);
    startCheckoutAnimation();

    const newRecord: AttendanceRecord = {
      id: Date.now(),
      date: formatDate(now),
      checkIn: formatTime(now),
      checkInTime: now,
      checkOut: null,
      checkOutTime: null,
      duration: null,
      status: 'Present'
    };
    setAttendanceRecords(prev => [newRecord, ...prev]);
  };

  const handleCheckOut = (): void => {
    if (!checkInTime) {
      Alert.alert('Error', 'You must check in first');
      return;
    }

    const now = new Date();
    const workDuration = (now.getTime() - checkInTime.getTime()) / (1000 * 60 * 60);

    let message = '';
    let type = '';

    if (workDuration < 4) {
      message = 'You have left early!';
      type = 'early';
    } else if (workDuration >= 4 && workDuration <= 5) {
      message = 'You have left on time!';
      type = 'ontime';
    } else {
      message = 'You have left late!';
      type = 'late';
    }

    setCheckoutMessage(message);
    setCheckoutType(type);
    setShowCheckoutAlert(true);
    setCountdown(5);
    startCheckoutAnimation();

    setAttendanceRecords(prev =>
      prev.map(record =>
        record.checkOut === null ? {
          ...record,
          checkOut: formatTime(now),
          checkOutTime: now,
          duration: formatDurationDetailed(record.checkInTime, now),
          status: type === 'early' ? 'Early' : type === 'ontime' ? 'On Time' : 'Late'
        } : record
      )
    );

    // Show Work Completed modal AFTER the checkout alert
    setTimeout(() => {
      setShowWorkCompletedModal(true);
      Animated.timing(workCompletedAnimatedValue, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }).start();
    }, 6000); // Show after 6 seconds (after checkout alert finishes)

    setTimeout(() => {
      setIsCheckedIn(false);
      setCheckInTime(null);
    }, 5000);
  };

  const startCheckoutAnimation = (): void => {
    animatedValue.setValue(0);
    Animated.timing(animatedValue, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  };

  const getWorkDuration = (): string => {
    if (!checkInTime) return '00:00:00';
    const now = new Date();
    const duration = now.getTime() - checkInTime.getTime();
    const hours = Math.floor(duration / (1000 * 60 * 60));
    const minutes = Math.floor((duration % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((duration % (1000 * 60)) / 1000);
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleLeaveTypeSelect = (leaveType: string): void => {
    setSelectedLeaveType(leaveType);
    if (leaveType === 'Other') {
      setShowCustomPurpose(true);
      Animated.timing(leaveAnimatedValue, {
        toValue: 1,
        duration: 300,
        useNativeDriver: false,
      }).start();
    } else {
      setShowCustomPurpose(false);
      setCustomPurpose('');
      Animated.timing(leaveAnimatedValue, {
        toValue: 0,
        duration: 300,
        useNativeDriver: false,
      }).start();
    }
  };

  const handleLeaveSubmit = (): void => {
    if (!leaveReason.trim()) {
      Alert.alert('Error', 'Please enter a reason for leave');
      return;
    }

    if (selectedLeaveType === 'Other' && !customPurpose.trim()) {
      Alert.alert('Error', 'Please enter your custom purpose');
      return;
    }

    // Show animated success modal
    setShowLeaveSuccessModal(true);
    Animated.timing(leaveSuccessAnimatedValue, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  };

  const handleLeaveSuccessClose = (): void => {
    Animated.timing(leaveSuccessAnimatedValue, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setShowLeaveSuccessModal(false);
      setLeaveReason('');
      setCustomPurpose('');
      setSelectedLeaveType('Sick Leave');
      setSelectedDuration('Full Day');
      setShowCustomPurpose(false);
    });
  };

  const handleContinueAlert = (): void => {
    setShowCheckoutAlert(false);
    setCountdown(5);
  };

  // Work from Home handlers
  const handleWorkFromHome = (): void => {
    const url = 'https://cheery-peony-f70d59.netlify.app/';
    
    Linking.openURL(url).catch((err) => {
      Alert.alert('Error', 'Unable to open the Work from Home portal. Please try again.');
      console.error('Failed to open URL:', err);
    });
  };

  const handleWfhSubmit = (): void => {
    if (!wfhUsername.trim() || !wfhDate.trim()) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    // Close WFH modal
    Animated.timing(wfhAnimatedValue, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setShowWorkFromHomeModal(false);
      
      // Show success modal
      setShowWfhSuccessModal(true);
      Animated.timing(wfhSuccessAnimatedValue, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }).start();
    });
  };

  const handleWfhSuccessClose = (): void => {
    Animated.timing(wfhSuccessAnimatedValue, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setShowWfhSuccessModal(false);
      setWfhUsername('');
      setWfhDate('');
      setCurrentScreen('login');
    });
  };

  const handleWfhCancel = (): void => {
    Animated.timing(wfhAnimatedValue, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setShowWorkFromHomeModal(false);
      setWfhUsername('');
      setWfhDate('');
    });
  };

  // Work Completed modal handler
  const handleWorkCompletedClose = (): void => {
    Animated.timing(workCompletedAnimatedValue, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setShowWorkCompletedModal(false);
    });
  };

  // Date picker handler
  const handleDateSelect = (): void => {
    const today = new Date();
    const formattedDate = today.toLocaleDateString('en-GB'); // DD/MM/YYYY format
    setWfhDate(formattedDate);
    setShowDatePicker(false);
  };

  // Status Confirmation handlers
  const handleStatusConfirmationYes = (): void => {
    Animated.timing(statusConfirmationAnimatedValue, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setShowStatusConfirmationModal(false);
      setCurrentScreen('login');
    });
  };

  const handleStatusConfirmationNo = (): void => {
    Animated.timing(statusConfirmationAnimatedValue, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setShowStatusConfirmationModal(false);
      // Stay on location screen
    });
  };

  // Welcome Screen
  if (currentScreen === 'welcome') {
    return (
      <View style={styles.welcomeContainer}>
        <StatusBar backgroundColor="#6366f1" barStyle="light-content" />
        <View style={styles.welcomeContent}>
          <View style={styles.buildingIcon}>
            <Text style={styles.buildingEmoji}>🏢</Text>
          </View>
          <Text style={styles.welcomeTitle}>{getTimeBasedGreeting()}!</Text>
          <Text style={styles.welcomeSubtitle}>Welcome to Employee Portal</Text>

          <View style={styles.featureList}>
            <View style={styles.featureItem}>
              <Text style={styles.featureIcon}>⏰</Text>
              <Text style={styles.featureText}>Track Attendance</Text>
            </View>
            <View style={styles.featureItem}>
              <Text style={styles.featureIcon}>📍</Text>
              <Text style={styles.featureText}>Location Based</Text>
            </View>
            <View style={styles.featureItem}>
              <Text style={styles.featureIcon}>📊</Text>
              <Text style={styles.featureText}>View History</Text>
            </View>
          </View>

          <TouchableOpacity style={styles.getStartedButton} onPress={handleGetStarted}>
            <Text style={styles.getStartedText}>Get Started →</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // Location Verification Screen
  if (currentScreen === 'location') {
    return (
      <View style={styles.locationContainer}>
        <StatusBar backgroundColor="#6366f1" barStyle="light-content" />
        <View style={styles.locationContent}>
          <View style={styles.locationIcon}>
            <Text style={styles.locationEmoji}>📍</Text>
          </View>
          <Text style={styles.locationTitle}>Location Verification</Text>
          <Text style={styles.locationSubtitle}>Verify your location to continue</Text>

          <View style={styles.locationCard}>
            <View style={styles.locationHeader}>
              <Text style={styles.locationCardIcon}>📍</Text>
              <Text style={styles.locationCardTitle}>Current Location</Text>
            </View>
            <Text style={styles.locationCoords}>Lat: {HYDERABAD_LAT}</Text>
            <Text style={styles.locationCoords}>Lng: {HYDERABAD_LNG}</Text>
            <Text style={styles.locationAddress}>Hyderabad, Telangana, India</Text>
            <View style={styles.locationSuccess}>
              <Text style={styles.successIcon}>✅</Text>
              <Text style={styles.successText}>Location detected successfully</Text>
            </View>
          </View>

          <View style={styles.locationWarning}>
            <Text style={styles.warningIcon}>⚠️</Text>
            <Text style={styles.warningText}>You must be within Hyderabad, Telangana to mark your attendance</Text>
          </View>

          <TouchableOpacity style={styles.verifyButton} onPress={handleLocationVerify}>
            <Text style={styles.verifyButtonText}>Verify & Continue →</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.workFromHomeButton} onPress={handleWorkFromHome}>
            <Text style={styles.workFromHomeIcon}>🏠</Text>
            <Text style={styles.workFromHomeText}>Work from Home</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.refreshButton}>
            <Text style={styles.refreshButtonText}>🔄 Refresh Location</Text>
          </TouchableOpacity>
        </View>

        {/* Work from Home Modal */}
        <Modal
          visible={showWorkFromHomeModal}
          transparent={true}
          animationType="none"
        >
          <Animated.View style={[
            styles.modalOverlay,
            {
              opacity: wfhAnimatedValue,
            }
          ]}>
            <Animated.View style={[
              styles.wfhModalContainer,
              {
                transform: [{
                  scale: wfhAnimatedValue.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.8, 1],
                  })
                }],
                opacity: wfhAnimatedValue,
              }
            ]}>
              <View style={styles.wfhModalHeader}>
                <Text style={styles.wfhModalIcon}>🏠</Text>
                <Text style={styles.wfhModalTitle}>Work from Home</Text>
                <Text style={styles.wfhModalSubtitle}>Enter your details to continue</Text>
              </View>

              <View style={styles.wfhModalForm}>
                <View style={styles.wfhInputContainer}>
                  <Text style={styles.wfhInputLabel}>Username</Text>
                  <TextInput
                    style={styles.wfhInput}
                    placeholder="Enter your username"
                    value={wfhUsername}
                    onChangeText={setWfhUsername}
                    placeholderTextColor="#9ca3af"
                  />
                </View>

                <View style={styles.wfhInputContainer}>
                  <Text style={styles.wfhInputLabel}>Date</Text>
                  <TouchableOpacity style={styles.datePickerButton} onPress={handleDateSelect}>
                    <Text style={styles.datePickerText}>
                      {wfhDate || 'Select Date'}
                    </Text>
                    <Text style={styles.datePickerIcon}>📅</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.wfhButtonContainer}>
                  <TouchableOpacity style={styles.wfhCancelButton} onPress={handleWfhCancel}>
                    <Text style={styles.wfhCancelButtonText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.wfhSubmitButton} onPress={handleWfhSubmit}>
                    <Text style={styles.wfhSubmitButtonText}>Submit</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </Animated.View>
          </Animated.View>
        </Modal>

        {/* Work from Home Success Modal */}
        <Modal
          visible={showWfhSuccessModal}
          transparent={true}
          animationType="none"
        >
          <Animated.View style={[
            styles.modalOverlay,
            {
              opacity: wfhSuccessAnimatedValue,
            }
          ]}>
            <Animated.View style={[
              styles.wfhSuccessModalContainer,
              {
                transform: [{
                  scale: wfhSuccessAnimatedValue.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.8, 1],
                  })
                }],
                opacity: wfhSuccessAnimatedValue,
              }
            ]}>
              <View style={styles.wfhSuccessContent}>
                <Text style={styles.wfhSuccessIcon}>✅</Text>
                <Text style={styles.wfhSuccessTitle}>Status Updated!</Text>
                <Text style={styles.wfhSuccessMessage}>
                  Your work from home request has been submitted successfully.
                </Text>
                <TouchableOpacity style={styles.wfhSuccessButton} onPress={handleWfhSuccessClose}>
                  <Text style={styles.wfhSuccessButtonText}>Continue</Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          </Animated.View>
        </Modal>

        {/* Status Confirmation Modal */}
        <Modal
          visible={showStatusConfirmationModal}
          transparent={true}
          animationType="none"
        >
          <Animated.View style={[
            styles.modalOverlay,
            {
              opacity: statusConfirmationAnimatedValue,
            }
          ]}>
            <Animated.View style={[
              styles.statusConfirmationModalContainer,
              {
                transform: [{
                  scale: statusConfirmationAnimatedValue.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.8, 1],
                  })
                }],
                opacity: statusConfirmationAnimatedValue,
              }
            ]}>
              <View style={styles.statusConfirmationContent}>
                <Text style={styles.statusConfirmationIcon}>❓</Text>
                <Text style={styles.statusConfirmationTitle}>Status Confirmation</Text>
                <Text style={styles.statusConfirmationMessage}>
                  Is status updated?
                </Text>
                <View style={styles.statusConfirmationButtonContainer}>
                  <TouchableOpacity 
                    style={styles.statusConfirmationNoButton} 
                    onPress={handleStatusConfirmationNo}
                  >
                    <Text style={styles.statusConfirmationNoButtonText}>NO</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={styles.statusConfirmationYesButton} 
                    onPress={handleStatusConfirmationYes}
                  >
                    <Text style={styles.statusConfirmationYesButtonText}>YES</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </Animated.View>
          </Animated.View>
        </Modal>
      </View>
    );
  }

  // Login Screen
  if (currentScreen === 'login') {
    return (
      <View style={styles.loginContainer}>
        <StatusBar backgroundColor="#6366f1" barStyle="light-content" />
        <View style={styles.loginContent}>
          <View style={styles.loginIcon}>
            <Text style={styles.lockEmoji}>🔒</Text>
          </View>
          <Text style={styles.loginTitle}>Employee Login</Text>
          <Text style={styles.loginSubtitle}>Enter your credentials to continue</Text>

          <View style={styles.loginForm}>
            <View style={styles.inputContainer}>
              <Text style={styles.inputIcon}>👤</Text>
              <TextInput
                style={styles.loginInput}
                placeholder="Username"
                value={employeeId}
                onChangeText={setEmployeeId}
                placeholderTextColor="#9ca3af"
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.inputIcon}>🔒</Text>
              <TextInput
                style={styles.loginInput}
                placeholder="Password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                placeholderTextColor="#9ca3af"
              />
              <TouchableOpacity
                style={styles.eyeIcon}
                onPress={() => setShowPassword(!showPassword)}
              >
                <Text style={styles.eyeText}>{showPassword ? '🙈' : '👁️'}</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={[styles.loginButton, loading && styles.loginButtonDisabled]}
              onPress={handleLogin}
              disabled={loading}
            >
              <Text style={styles.loginButtonText}>
                {loading ? 'Logging in...' : 'Login'}
              </Text>
            </TouchableOpacity>

            <View style={styles.demoCredentials}>
              <Text style={styles.demoTitle}>Demo Credentials:</Text>
              <Text style={styles.demoText}>Username: employee or bhuvan</Text>
              <Text style={styles.demoText}>Password: 123456</Text>
            </View>
          </View>
        </View>
      </View>
    );
  }

  // Dashboard Screen
  if (currentScreen === 'dashboard') {
    return (
      <View style={styles.dashboardContainer}>
        <StatusBar backgroundColor="#6366f1" barStyle="light-content" />

        {/* Header */}
        <View style={styles.dashboardHeader}>
          <View style={styles.headerContent}>
            <Text style={styles.greetingText}>{getTimeBasedGreeting()}</Text>
            <Text style={styles.userName}>{loggedInUser === 'bhuvan' ? 'Bhuvan' : loggedInUser}</Text>
            <Text style={styles.userRole}>Senior Developer</Text>
            <Text style={styles.dateTime}>{formatDate(currentTime)} - {formatTime(currentTime)}</Text>
          </View>
          <TouchableOpacity style={styles.profileIcon}>
            <Text style={styles.profileEmoji}>👤</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.dashboardContent} showsVerticalScrollIndicator={false}>
          {/* Working Status Card */}
          <View style={styles.workingCard}>
            <View style={styles.statusRow}>
              <View style={styles.statusIndicator}>
                <View style={[styles.statusDot, isCheckedIn ? styles.workingDot : styles.offlineDot]} />
                <Text style={styles.statusText}>
                  {isCheckedIn ? 'Working' : 'Not Working'}
                </Text>
              </View>
            </View>

            <Text style={styles.workingTimeLabel}>Working Time</Text>
            <Text style={styles.workingTime}>{getWorkDuration()}</Text>

            <View style={styles.checkInInfo}>
              <Text style={styles.checkInLabel}>
                Check In: {checkInTime ? formatTime(checkInTime) : '--:--'}
              </Text>
              <Text style={styles.targetTime}>Target: 9:30 AM - 4:00 PM</Text>
            </View>

            <View style={styles.buttonRow}>
              <TouchableOpacity
                style={[
                  styles.checkButton, 
                  isCheckedIn ? styles.disabledCheckInButton : styles.checkInButton
                ]}
                onPress={handleCheckIn}
                disabled={isCheckedIn}
              >
                <Text style={[
                  styles.checkButtonText,
                  isCheckedIn && styles.disabledButtonText
                ]}>Check In</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.checkButton, 
                  isCheckedIn ? styles.checkOutButtonActive : styles.checkOutButton
                ]}
                onPress={handleCheckOut}
                disabled={!isCheckedIn}
              >
                <Text style={[
                  isCheckedIn ? styles.checkOutButtonActiveText : styles.checkOutButtonText
                ]}>Check Out</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Stats Cards */}
          <View style={styles.statsContainer}>
            <View style={styles.statCard}>
              <Text style={styles.statIcon}>⏰</Text>
              <Text style={styles.statLabel}>Total Hours</Text>
              <Text style={styles.statValue}>{totalHours} hrs</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statIcon}>📅</Text>
              <Text style={styles.statLabel}>This Week</Text>
              <Text style={styles.statValue}>{weekHours} hrs</Text>
            </View>
          </View>

          <View style={styles.bottomPadding} />
        </ScrollView>

        {/* Bottom Navigation */}
        <View style={styles.bottomNavigation}>
          <TouchableOpacity
            style={[styles.navItem, currentScreen === 'dashboard' && styles.activeNavItem]}
            onPress={() => setCurrentScreen('dashboard')}
          >
            <Text style={[styles.navIcon, currentScreen === 'dashboard' && styles.activeNavIcon]}>🏠</Text>
            <Text style={[styles.navText, currentScreen === 'dashboard' && styles.activeNavText]}>Home</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.navItem, currentScreen === 'leave' && styles.activeNavItem]}
            onPress={() => setCurrentScreen('leave')}
          >
            <Text style={[styles.navIcon, currentScreen === 'leave' && styles.activeNavIcon]}>📄</Text>
            <Text style={[styles.navText, currentScreen === 'leave' && styles.activeNavText]}>Leave</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.navItem, currentScreen === 'attendance' && styles.activeNavItem]}
            onPress={() => setCurrentScreen('attendance')}
          >
            <Text style={[styles.navIcon, currentScreen === 'attendance' && styles.activeNavIcon]}>📊</Text>
            <Text style={[styles.navText, currentScreen === 'attendance' && styles.activeNavText]}>Attendance</Text>
          </TouchableOpacity>
        </View>

        {/* Checkout Alert Modal */}
        <Modal
          visible={showCheckoutAlert}
          transparent={true}
          animationType="none"
        >
          <Animated.View style={[
            styles.modalOverlay,
            {
              opacity: animatedValue,
            }
          ]}>
            <Animated.View style={[
              styles.checkoutAlertContainer,
              {
                transform: [{
                  scale: animatedValue.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.8, 1],
                  })
                }],
                opacity: animatedValue,
              }
            ]}>
              <View style={styles.checkoutAlertContent}>
                <Text style={styles.checkoutAlertIcon}>
                  {checkoutType === 'checkin' ? '✅' : checkoutType === 'early' ? '⚠️' : checkoutType === 'ontime' ? '✅' : '🕐'}
                </Text>
                <Text style={styles.checkoutAlertTitle}>{checkoutMessage}</Text>
                <Text style={styles.checkoutAlertTime}>
                  {checkInTime ? formatTime(checkInTime) : formatTime(new Date())}
                </Text>
                <Text style={styles.checkoutAlertLocation}>
                  📍 Hyderabad, Telangana, India
                </Text>
                <Text style={styles.checkoutAlertCountdown}>
                  Auto-close in {countdown}s
                </Text>
                <TouchableOpacity style={styles.checkoutAlertButton} onPress={handleContinueAlert}>
                  <Text style={styles.checkoutAlertButtonText}>Continue</Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          </Animated.View>
        </Modal>

        {/* Work Completed Modal */}
        <Modal
          visible={showWorkCompletedModal}
          transparent={true}
          animationType="none"
        >
          <Animated.View style={[
            styles.modalOverlay,
            {
              opacity: workCompletedAnimatedValue,
            }
          ]}>
            <Animated.View style={[
              styles.workCompletedModalContainer,
              {
                transform: [{
                  scale: workCompletedAnimatedValue.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.8, 1],
                  })
                }],
                opacity: workCompletedAnimatedValue,
              }
            ]}>
              <View style={styles.workCompletedContent}>
                <Text style={styles.workCompletedIcon}>🎉</Text>
                <Text style={styles.workCompletedTitle}>Work Completed!</Text>
                <Text style={styles.workCompletedMessage}>
                  Great job! You have successfully completed your work for today.
                </Text>
                <TouchableOpacity style={styles.workCompletedButton} onPress={handleWorkCompletedClose}>
                  <Text style={styles.workCompletedButtonText}>Continue</Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          </Animated.View>
        </Modal>
      </View>
    );
  }

  // Leave Screen
  if (currentScreen === 'leave') {
    return (
      <View style={styles.leaveContainer}>
        <StatusBar backgroundColor="#6366f1" barStyle="light-content" />

        <View style={styles.leaveHeader}>
          <Text style={styles.leaveTitle}>Leave Request</Text>
          <Text style={styles.leaveSubtitle}>Apply for your leave</Text>
        </View>

        <ScrollView style={styles.leaveContent} showsVerticalScrollIndicator={false}>
          {/* Leave Balance Section - Fixed and Modern */}
          <View style={styles.leaveBalanceSection}>
            <Text style={styles.leaveBalanceTitle}>Leave Balance</Text>
            <View style={styles.leaveBalanceContainer}>
              <View style={styles.leaveBalanceItem}>
                <View style={[styles.leaveBalanceCircle, { backgroundColor: '#10b981' }]}>
                  <Text style={styles.leaveBalanceNumber}>14</Text>
                </View>
                <Text style={styles.leaveBalanceLabel}>Sick Leave</Text>
              </View>
              <View style={styles.leaveBalanceItem}>
                <View style={[styles.leaveBalanceCircle, { backgroundColor: '#f59e0b' }]}>
                  <Text style={styles.leaveBalanceNumber}>12</Text>
                </View>
                <Text style={styles.leaveBalanceLabel}>Casual Leave</Text>
              </View>
              <View style={styles.leaveBalanceItem}>
                <View style={[styles.leaveBalanceCircle, { backgroundColor: '#ef4444' }]}>
                  <Text style={styles.leaveBalanceNumber}>4</Text>
                </View>
                <Text style={styles.leaveBalanceLabel}>Annual Leave</Text>
              </View>
            </View>
          </View>

          {/* Apply for Leave */}
          <View style={styles.applyLeaveSection}>
            <Text style={styles.applyLeaveTitle}>Apply for Leave</Text>

            <Text style={styles.leaveFieldLabel}>Leave Type</Text>
            <View style={styles.leaveTypeContainer}>
              {[
                { name: 'Sick Leave', icon: '🤒', color: '#10b981' },
                { name: 'Casual Leave', icon: '📋', color: '#f59e0b' },
                { name: 'Earned Leave', icon: '🏆', color: '#ef4444' },
                { name: 'Other', icon: '📝', color: '#6366f1' }
              ].map((type) => (
                <TouchableOpacity
                  key={type.name}
                  style={[
                    styles.leaveTypeButton,
                    selectedLeaveType === type.name && { backgroundColor: type.color, borderColor: type.color }
                  ]}
                  onPress={() => handleLeaveTypeSelect(type.name)}
                >
                  <Text style={styles.leaveTypeIcon}>{type.icon}</Text>
                  <Text style={[
                    styles.leaveTypeText,
                    selectedLeaveType === type.name && { color: 'white' }
                  ]}>
                    {type.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Custom Purpose Input - Animated */}
            <Animated.View style={[
              styles.customPurposeContainer,
              {
                height: leaveAnimatedValue.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, 80],
                }),
                opacity: leaveAnimatedValue,
              }
            ]}>
              {showCustomPurpose && (
                <>
                  <Text style={styles.leaveFieldLabel}>Custom Purpose</Text>
                  <TextInput
                    style={styles.customPurposeInput}
                    placeholder="Enter your custom leave purpose..."
                    value={customPurpose}
                    onChangeText={setCustomPurpose}
                    multiline
                  />
                </>
              )}
            </Animated.View>

            <Text style={styles.leaveFieldLabel}>Duration</Text>
            <View style={styles.durationContainer}>
              {['Half Day', 'Full Day', 'Multiple Days'].map((duration) => (
                <TouchableOpacity
                  key={duration}
                  style={[
                    styles.durationButton,
                    selectedDuration === duration && styles.selectedDuration
                  ]}
                  onPress={() => setSelectedDuration(duration)}
                >
                  <Text style={[
                    styles.durationText,
                    selectedDuration === duration && styles.selectedDurationText
                  ]}>
                    {duration}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.leaveFieldLabel}>Reason</Text>
            <TextInput
              style={styles.reasonInput}
              placeholder="Write your reason here..."
              value={leaveReason}
              onChangeText={setLeaveReason}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />

            <TouchableOpacity style={styles.applyLeaveButton} onPress={handleLeaveSubmit}>
              <Text style={styles.applyLeaveButtonText}>Apply for Leave →</Text>
            </TouchableOpacity>
          </View>

          {/* Working Hours */}
          <View style={styles.workingHoursSection}>
            <Text style={styles.workingHoursTitle}>Working Hours</Text>
            <View style={styles.workingHoursContainer}>
              <View style={styles.workingHoursItem}>
                <Text style={styles.workingHoursIcon}>⏰</Text>
                <Text style={styles.workingHoursLabel}>Total Hours</Text>
                <Text style={styles.workingHoursValue}>{totalHours} hrs</Text>
              </View>
              <View style={styles.workingHoursItem}>
                <Text style={styles.workingHoursIcon}>📅</Text>
                <Text style={styles.workingHoursLabel}>This Week</Text>
                <Text style={styles.workingHoursValue}>{weekHours} hrs</Text>
              </View>
            </View>
          </View>

          <View style={styles.bottomPadding} />
        </ScrollView>

        {/* Bottom Navigation */}
        <View style={styles.bottomNavigation}>
          <TouchableOpacity
            style={[styles.navItem, currentScreen === 'dashboard' && styles.activeNavItem]}
            onPress={() => setCurrentScreen('dashboard')}
          >
            <Text style={[styles.navIcon, currentScreen === 'dashboard' && styles.activeNavIcon]}>🏠</Text>
            <Text style={[styles.navText, currentScreen === 'dashboard' && styles.activeNavText]}>Home</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.navItem, currentScreen === 'leave' && styles.activeNavItem]}
            onPress={() => setCurrentScreen('leave')}
          >
            <Text style={[styles.navIcon, currentScreen === 'leave' && styles.activeNavIcon]}>📄</Text>
            <Text style={[styles.navText, currentScreen === 'leave' && styles.activeNavText]}>Leave</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.navItem, currentScreen === 'attendance' && styles.activeNavItem]}
            onPress={() => setCurrentScreen('attendance')}
          >
            <Text style={[styles.navIcon, currentScreen === 'attendance' && styles.activeNavIcon]}>📊</Text>
            <Text style={[styles.navText, currentScreen === 'attendance' && styles.activeNavText]}>Attendance</Text>
          </TouchableOpacity>
        </View>

        {/* Leave Success Modal */}
        <LeaveSuccessModal
          visible={showLeaveSuccessModal}
          animatedValue={leaveSuccessAnimatedValue}
          leaveType={selectedLeaveType === 'Other' ? customPurpose : selectedLeaveType}
          duration={selectedDuration}
          reason={leaveReason}
          onClose={handleLeaveSuccessClose}
        />
      </View>
    );
  }

  // Attendance Screen
  if (currentScreen === 'attendance') {
    return (
      <View style={styles.attendanceContainer}>
        <StatusBar backgroundColor="#6366f1" barStyle="light-content" />

        <View style={styles.attendanceHeader}>
          <Text style={styles.attendanceTitle}>Attendance History</Text>
          <Text style={styles.attendanceSubtitle}>Track your daily attendance</Text>
        </View>

        <ScrollView style={styles.attendanceContent} showsVerticalScrollIndicator={false}>
          {/* Stats Summary */}
          <View style={styles.attendanceStats}>
            <View style={styles.attendanceStatItem}>
              <Text style={styles.attendanceStatNumber}>{attendanceRecords.filter(r => r.status === 'Present' || r.status === 'On Time' || r.status === 'Late').length}</Text>
              <Text style={styles.attendanceStatLabel}>Present Days</Text>
              <View style={[styles.attendanceStatDot, { backgroundColor: '#10b981' }]} />
            </View>

            <View style={styles.attendanceStatItem}>
              <Text style={[styles.attendanceStatNumber, { color: '#ef4444' }]}>{attendanceRecords.filter(r => r.status === 'Late').length}</Text>
              <Text style={styles.attendanceStatLabel}>Late Marks</Text>
              <View style={[styles.attendanceStatDot, { backgroundColor: '#ef4444' }]} />
            </View>

            <View style={styles.attendanceStatItem}>
              <Text style={[styles.attendanceStatNumber, { color: '#10b981' }]}>{attendanceRecords.filter(r => r.status === 'Early').length}</Text>
              <Text style={styles.attendanceStatLabel}>Early Marks</Text>
              <View style={[styles.attendanceStatDot, { backgroundColor: '#10b981' }]} />
            </View>

            <View style={styles.attendanceStatItem}>
              <Text style={[styles.attendanceStatNumber, { color: '#3b82f6' }]}>{attendanceRecords.filter(r => r.status === 'On Time').length}</Text>
              <Text style={styles.attendanceStatLabel}>On Time</Text>
              <View style={[styles.attendanceStatDot, { backgroundColor: '#3b82f6' }]} />
            </View>
          </View>

          {/* Recent Attendance */}
          <View style={styles.recentAttendance}>
            <View style={styles.recentHeader}>
              <Text style={styles.recentTitle}>Recent Attendance</Text>
              <TouchableOpacity style={styles.filterButton}>
                <Text style={styles.filterText}>🔽 Filter</Text>
              </TouchableOpacity>
            </View>

            {attendanceRecords.length === 0 ? (
              <View style={styles.noRecords}>
                <Text style={styles.noRecordsIcon}>📅</Text>
                <Text style={styles.noRecordsTitle}>No Attendance Records</Text>
                <Text style={styles.noRecordsText}>Your attendance history will appear here once you start checking in</Text>
              </View>
            ) : (
              attendanceRecords.map((record) => (
                <View key={record.id} style={styles.attendanceRecord}>
                  <View style={styles.recordDate}>
                    <Text style={styles.recordDateText}>{record.date}</Text>
                    <Text style={styles.recordDayText}>Mon, {record.date}</Text>
                  </View>

                  <View style={styles.recordDetails}>
                    <View style={styles.recordTime}>
                      <Text style={styles.timeLabel}>Check In</Text>
                      <Text style={styles.timeValue}>{record.checkIn}</Text>
                    </View>

                    <View style={styles.recordTime}>
                      <Text style={styles.timeLabel}>Check Out</Text>
                      <Text style={styles.timeValue}>{record.checkOut || '--:--'}</Text>
                    </View>

                    <View style={styles.recordTime}>
                      <Text style={styles.timeLabel}>Duration</Text>
                      <Text style={styles.timeValue}>{record.duration || '0h 0m 0s'}</Text>
                    </View>
                  </View>

                  <View style={[styles.statusBadge,
                  record.status === 'Late' && styles.lateBadge,
                  record.status === 'On Time' && styles.onTimeBadge,
                  record.status === 'Early' && styles.earlyBadge
                  ]}>
                    <Text style={[styles.statusBadgeText,
                    record.status === 'On Time' && { color: '#10b981' },
                    record.status === 'Early' && { color: '#f59e0b' }
                    ]}>{record.status}</Text>
                  </View>
                </View>
              ))
            )}
          </View>

          <View style={styles.bottomPadding} />
        </ScrollView>

        {/* Bottom Navigation */}
        <View style={styles.bottomNavigation}>
          <TouchableOpacity
            style={[styles.navItem, currentScreen === 'dashboard' && styles.activeNavItem]}
            onPress={() => setCurrentScreen('dashboard')}
          >
            <Text style={[styles.navIcon, currentScreen === 'dashboard' && styles.activeNavIcon]}>🏠</Text>
            <Text style={[styles.navText, currentScreen === 'dashboard' && styles.activeNavText]}>Home</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.navItem, currentScreen === 'leave' && styles.activeNavItem]}
            onPress={() => setCurrentScreen('leave')}
          >
            <Text style={[styles.navIcon, currentScreen === 'leave' && styles.activeNavIcon]}>📄</Text>
            <Text style={[styles.navText, currentScreen === 'leave' && styles.activeNavText]}>Leave</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.navItem, currentScreen === 'attendance' && styles.activeNavItem]}
            onPress={() => setCurrentScreen('attendance')}
          >
            <Text style={[styles.navIcon, currentScreen === 'attendance' && styles.activeNavIcon]}>📊</Text>
            <Text style={[styles.navText, currentScreen === 'attendance' && styles.activeNavText]}>Attendance</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return null;
};

// Checkout Alert Modal Component with Countdown
interface CheckoutAlertModalProps {
  visible: boolean;
  message: string;
  type: string;
  animatedValue: Animated.Value;
  checkInTime: Date | null;
  location: LocationData | null;
  countdown: number;
  onContinue: () => void;
}

const CheckoutAlertModal: React.FC<CheckoutAlertModalProps> = ({
  visible,
  message,
  type,
  animatedValue,
  checkInTime,
  location,
  countdown,
  onContinue
}) => {
  const getAlertIcon = (): string => {
    switch (type) {
      case 'early': return '⚠️';
      case 'ontime': return '✅';
      case 'late': return '🔴';
      case 'checkin': return '✅';
      default: return '✅';
    }
  };

  const getAlertColor = (): string => {
    switch (type) {
      case 'early': return '#f59e0b';
      case 'ontime': return '#10b981';
      case 'late': return '#ef4444';
      case 'checkin': return '#10b981';
      default: return '#10b981';
    }
  };

  const getSubMessage = (): string => {
    switch (type) {
      case 'early': return 'Please complete your working hours';
      case 'ontime': return 'Have a great day!';
      case 'late': return 'Thank you for your dedication!';
      case 'checkin': return 'Better late than never!';
      default: return 'Have a great day!';
    }
  };

  return (
    <Modal visible={visible} transparent={true} animationType="fade">
      <View style={styles.alertModalOverlay}>
        <Animated.View
          style={[
            styles.alertModalContainer,
            {
              transform: [{
                scale: animatedValue.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.8, 1],
                })
              }],
              opacity: animatedValue
            }
          ]}
        >
          <View style={[styles.alertIconContainer, { backgroundColor: getAlertColor() }]}>
            <Text style={styles.alertModalIcon}>{getAlertIcon()}</Text>
          </View>

          <Text style={styles.alertModalTitle}>{message}</Text>
          <Text style={styles.alertModalSubtitle}>{getSubMessage()}</Text>

          {type === 'checkin' && (
            <View style={[styles.alertBadge, { backgroundColor: '#ef4444' }]}>
              <Text style={styles.alertBadgeText}>⚠ LATE</Text>
            </View>
          )}

          <View style={styles.alertDetails}>
            <View style={styles.alertDetailItem}>
              <Text style={styles.alertDetailIcon}>⏰</Text>
              <Text style={styles.alertDetailLabel}>
                {type === 'checkin' ? 'Check-in Time' : 'Check-out Time'}
              </Text>
              <Text style={styles.alertDetailValue}>
                {checkInTime ? checkInTime.toLocaleTimeString('en-US', {
                  hour: '2-digit',
                  minute: '2-digit',
                  hour12: true
                }) : new Date().toLocaleTimeString('en-US', {
                  hour: '2-digit',
                  minute: '2-digit',
                  hour12: true
                })}
              </Text>
            </View>

            <View style={styles.alertDetailItem}>
              <Text style={styles.alertDetailIcon}>📍</Text>
              <Text style={styles.alertDetailLabel}>Location</Text>
              <Text style={styles.alertDetailValue}>
                {location?.address || 'Hyderabad, Telangana'}
              </Text>
            </View>
          </View>

          <Text style={styles.autoCloseText}>Auto-closing in {countdown}s</Text>

          <TouchableOpacity style={styles.continueButton} onPress={onContinue}>
            <Text style={styles.continueButtonText}>Continue →</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </Modal>
  );
};

// Leave Success Modal Component
interface LeaveSuccessModalProps {
  visible: boolean;
  animatedValue: Animated.Value;
  leaveType: string;
  duration: string;
  reason: string;
  onClose: () => void;
}

const LeaveSuccessModal: React.FC<LeaveSuccessModalProps> = ({
  visible,
  animatedValue,
  leaveType,
  duration,
  reason,
  onClose
}) => {
  return (
    <Modal visible={visible} transparent={true} animationType="none">
      <View style={styles.leaveSuccessOverlay}>
        <Animated.View
          style={[
            styles.leaveSuccessContainer,
            {
              transform: [{
                scale: animatedValue.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.5, 1],
                })
              }],
              opacity: animatedValue
            }
          ]}
        >
          <View style={styles.leaveSuccessIconContainer}>
            <Text style={styles.leaveSuccessIcon}>✅</Text>
          </View>

          <Text style={styles.leaveSuccessTitle}>Leave Request Submitted</Text>
          <Text style={styles.leaveSuccessSubtitle}>Your request has been sent for approval</Text>

          <View style={styles.leaveSuccessDetails}>
            <View style={styles.leaveSuccessDetailRow}>
              <Text style={styles.leaveSuccessDetailLabel}>Leave Type:</Text>
              <Text style={styles.leaveSuccessDetailValue}>{leaveType}</Text>
            </View>
            <View style={styles.leaveSuccessDetailRow}>
              <Text style={styles.leaveSuccessDetailLabel}>Duration:</Text>
              <Text style={styles.leaveSuccessDetailValue}>{duration}</Text>
            </View>
            <View style={styles.leaveSuccessDetailRow}>
              <Text style={styles.leaveSuccessDetailLabel}>Reason:</Text>
              <Text style={styles.leaveSuccessDetailValue}>{reason}</Text>
            </View>
          </View>

          <TouchableOpacity style={styles.leaveSuccessButton} onPress={onClose}>
            <Text style={styles.leaveSuccessButtonText}>Great! ✨</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </Modal>
  );
}; const
  styles = StyleSheet.create({
    // Welcome Screen
    welcomeContainer: {
      flex: 1,
      backgroundColor: '#6366f1',
    },
    welcomeContent: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 30,
    },
    buildingIcon: {
      width: 100,
      height: 100,
      backgroundColor: 'rgba(255,255,255,0.2)',
      borderRadius: 50,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 30,
    },
    buildingEmoji: {
      fontSize: 50,
    },
    welcomeTitle: {
      fontSize: 32,
      fontWeight: 'bold',
      color: 'white',
      marginBottom: 10,
    },
    welcomeSubtitle: {
      fontSize: 16,
      color: 'rgba(255,255,255,0.8)',
      marginBottom: 50,
    },
    featureList: {
      marginBottom: 50,
    },
    featureItem: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 20,
    },
    featureIcon: {
      fontSize: 24,
      marginRight: 15,
    },
    featureText: {
      fontSize: 16,
      color: 'white',
    },
    getStartedButton: {
      backgroundColor: 'white',
      paddingHorizontal: 40,
      paddingVertical: 15,
      borderRadius: 25,
    },
    getStartedText: {
      color: '#6366f1',
      fontSize: 16,
      fontWeight: 'bold',
    },

    // Location Screen
    locationContainer: {
      flex: 1,
      backgroundColor: '#6366f1',
    },
    locationContent: {
      flex: 1,
      paddingHorizontal: 30,
      paddingTop: 100,
    },
    locationIcon: {
      alignSelf: 'center',
      width: 80,
      height: 80,
      backgroundColor: 'rgba(255,255,255,0.2)',
      borderRadius: 40,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 30,
    },
    locationEmoji: {
      fontSize: 40,
    },
    locationTitle: {
      fontSize: 28,
      fontWeight: 'bold',
      color: 'white',
      textAlign: 'center',
      marginBottom: 10,
    },
    locationSubtitle: {
      fontSize: 16,
      color: 'rgba(255,255,255,0.8)',
      textAlign: 'center',
      marginBottom: 40,
    },
    locationCard: {
      backgroundColor: 'white',
      borderRadius: 15,
      padding: 20,
      marginBottom: 20,
    },
    locationHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 15,
    },
    locationCardIcon: {
      fontSize: 20,
      marginRight: 10,
    },
    locationCardTitle: {
      fontSize: 16,
      fontWeight: 'bold',
      color: '#333',
    },
    locationCoords: {
      fontSize: 14,
      color: '#666',
      marginBottom: 5,
    },
    locationAddress: {
      fontSize: 16,
      color: '#333',
      marginBottom: 15,
    },
    locationSuccess: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#dcfce7',
      padding: 10,
      borderRadius: 8,
    },
    successIcon: {
      fontSize: 16,
      marginRight: 8,
    },
    successText: {
      color: '#16a34a',
      fontSize: 14,
    },
    locationWarning: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#fef3c7',
      padding: 15,
      borderRadius: 10,
      marginBottom: 30,
    },
    warningIcon: {
      fontSize: 20,
      marginRight: 10,
    },
    warningText: {
      color: '#92400e',
      fontSize: 14,
      flex: 1,
    },
    verifyButton: {
      backgroundColor: '#10b981',
      paddingVertical: 15,
      borderRadius: 25,
      marginBottom: 15,
    },
    verifyButtonText: {
      color: 'white',
      fontSize: 16,
      fontWeight: 'bold',
      textAlign: 'center',
    },
    refreshButton: {
      backgroundColor: 'rgba(255,255,255,0.2)',
      paddingVertical: 15,
      borderRadius: 25,
    },
    refreshButtonText: {
      color: 'white',
      fontSize: 16,
      textAlign: 'center',
    },

    // Login Screen
    loginContainer: {
      flex: 1,
      backgroundColor: '#6366f1',
    },
    loginContent: {
      flex: 1,
      justifyContent: 'center',
      paddingHorizontal: 30,
    },
    loginIcon: {
      alignSelf: 'center',
      width: 80,
      height: 80,
      backgroundColor: 'rgba(255,255,255,0.2)',
      borderRadius: 40,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 30,
    },
    lockEmoji: {
      fontSize: 40,
    },
    loginTitle: {
      fontSize: 28,
      fontWeight: 'bold',
      color: 'white',
      textAlign: 'center',
      marginBottom: 10,
    },
    loginSubtitle: {
      fontSize: 16,
      color: 'rgba(255,255,255,0.8)',
      textAlign: 'center',
      marginBottom: 40,
    },
    loginForm: {
      backgroundColor: 'white',
      borderRadius: 20,
      padding: 30,
    },
    inputContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      borderBottomWidth: 1,
      borderBottomColor: '#e5e7eb',
      marginBottom: 25,
      paddingBottom: 10,
    },
    inputIcon: {
      fontSize: 20,
      marginRight: 15,
      color: '#6b7280',
    },
    loginInput: {
      flex: 1,
      fontSize: 16,
      color: '#333',
    },
    eyeIcon: {
      padding: 5,
      minWidth: 30,
      alignItems: 'center',
    },
    eyeText: {
      fontSize: 18,
    },
    loginButton: {
      backgroundColor: '#6366f1',
      paddingVertical: 15,
      borderRadius: 25,
      marginBottom: 30,
    },
    loginButtonDisabled: {
      backgroundColor: '#9ca3af',
    },
    loginButtonText: {
      color: 'white',
      fontSize: 16,
      fontWeight: 'bold',
      textAlign: 'center',
    },
    demoCredentials: {
      alignItems: 'center',
    },
    demoTitle: {
      fontSize: 14,
      fontWeight: 'bold',
      color: '#6b7280',
      marginBottom: 5,
    },
    demoText: {
      fontSize: 12,
      color: '#9ca3af',
      marginBottom: 2,
    },

    // Dashboard Screen
    dashboardContainer: {
      flex: 1,
      backgroundColor: '#f8fafc',
    },
    dashboardHeader: {
      backgroundColor: '#6366f1',
      paddingHorizontal: 20,
      paddingTop: 50,
      paddingBottom: 30,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
    },
    headerContent: {
      flex: 1,
    },
    greetingText: {
      fontSize: 24,
      fontWeight: 'bold',
      color: 'white',
    },
    userName: {
      fontSize: 18,
      color: 'rgba(255,255,255,0.9)',
      marginTop: 5,
    },
    userRole: {
      fontSize: 14,
      color: 'rgba(255,255,255,0.7)',
      marginTop: 2,
    },
    dateTime: {
      fontSize: 12,
      color: 'rgba(255,255,255,0.6)',
      marginTop: 5,
    },
    profileIcon: {
      width: 40,
      height: 40,
      backgroundColor: 'rgba(255,255,255,0.2)',
      borderRadius: 20,
      justifyContent: 'center',
      alignItems: 'center',
    },
    profileEmoji: {
      fontSize: 20,
    },
    dashboardContent: {
      flex: 1,
      paddingHorizontal: 20,
    },
    workingCard: {
      backgroundColor: 'white',
      borderRadius: 16,
      padding: 20,
      marginTop: 10,
      marginBottom: 20,
      marginHorizontal: 0,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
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
    workingDot: {
      backgroundColor: '#4CAF50',
    },
    offlineDot: {
      backgroundColor: '#FF5722',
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
    disabledCheckInButton: {
      backgroundColor: '#e5e7eb',
    },
    disabledButtonText: {
      color: '#9ca3af',
      fontSize: 16,
      fontWeight: '600',
    },
    checkOutButtonActive: {
      backgroundColor: '#ef4444',
    },
    checkOutButtonActiveText: {
      color: 'white',
      fontSize: 16,
      fontWeight: '600',
    },
    checkBtnText: {
      color: 'white',
      fontSize: 14,
      fontWeight: 'bold',
      textAlign: 'center',
    },
    statsContainer: {
      flexDirection: 'row',
      justifyContent: 'center',
      paddingHorizontal: 10,
      marginBottom: 30,
    },
    statCard: {
      backgroundColor: 'white',
      borderRadius: 15,
      padding: 20,
      width: (width - 60) / 2,
      marginHorizontal: 5,
      alignItems: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.15,
      shadowRadius: 12,
      elevation: 8,
    },
    statIcon: {
      fontSize: 24,
      marginBottom: 10,
    },
    statLabel: {
      fontSize: 14,
      color: '#6b7280',
      marginBottom: 5,
    },
    statValue: {
      fontSize: 18,
      fontWeight: 'bold',
      color: '#333',
    },

    // Leave Screen
    leaveContainer: {
      flex: 1,
      backgroundColor: '#6366f1',
    },
    leaveHeader: {
      paddingHorizontal: 20,
      paddingTop: 50,
      paddingBottom: 30,
    },
    leaveTitle: {
      fontSize: 28,
      fontWeight: 'bold',
      color: 'white',
      textAlign: 'center',
    },
    leaveSubtitle: {
      fontSize: 16,
      color: 'rgba(255,255,255,0.8)',
      textAlign: 'center',
      marginTop: 5,
    },
    leaveContent: {
      flex: 1,
      backgroundColor: '#f8fafc',
      borderTopLeftRadius: 25,
      borderTopRightRadius: 25,
      paddingHorizontal: 20,
      paddingTop: 20,
    },
    leaveBalanceSection: {
      backgroundColor: 'white',
      marginHorizontal: 20,
      marginTop: -20,
      borderRadius: 16,
      padding: 20,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 4,
      marginBottom: 20,
    },
    leaveBalanceTitle: {
      fontSize: 20,
      fontWeight: 'bold',
      color: '#1e293b',
      marginBottom: 20,
    },
    leaveBalanceContainer: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      marginBottom: 30,
      backgroundColor: 'white',
      borderRadius: 15,
      padding: 20,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 5,
    },
    leaveBalanceItem: {
      alignItems: 'center',
      flex: 1,
    },
    leaveBalanceCircle: {
      width: 80,
      height: 80,
      borderRadius: 40,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 15,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    leaveBalanceNumber: {
      fontSize: 28,
      fontWeight: 'bold',
      color: 'white',
    },
    leaveBalanceLabel: {
      fontSize: 14,
      color: '#64748b',
      textAlign: 'center',
      fontWeight: '600',
    },
    applyLeaveSection: {
      backgroundColor: 'white',
      borderRadius: 15,
      padding: 20,
      marginBottom: 20,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 5,
    },
    applyLeaveTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      color: '#333',
      marginBottom: 20,
    },
    leaveFieldLabel: {
      fontSize: 16,
      fontWeight: '600',
      color: '#333',
      marginBottom: 10,
    },
    leaveTypeContainer: {
      marginBottom: 20,
    },
    leaveTypeButton: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#f8fafc',
      padding: 15,
      borderRadius: 10,
      marginBottom: 10,
      borderWidth: 2,
      borderColor: '#e5e7eb',
    },
    leaveTypeIcon: {
      fontSize: 20,
      marginRight: 10,
    },
    leaveTypeText: {
      fontSize: 14,
      color: '#333',
    },
    customPurposeContainer: {
      overflow: 'hidden',
      marginBottom: 10,
    },
    customPurposeInput: {
      backgroundColor: '#f8fafc',
      borderRadius: 10,
      padding: 15,
      fontSize: 16,
      borderWidth: 1,
      borderColor: '#e5e7eb',
      textAlignVertical: 'top',
    },
    durationContainer: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 20,
    },
    durationButton: {
      flex: 1,
      backgroundColor: '#f8fafc',
      padding: 12,
      borderRadius: 8,
      marginHorizontal: 2,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: '#e5e7eb',
    },
    selectedDuration: {
      backgroundColor: '#6366f1',
      borderColor: '#6366f1',
    },
    durationText: {
      fontSize: 14,
      color: '#333',
    },
    selectedDurationText: {
      color: 'white',
    },
    reasonInput: {
      backgroundColor: '#f8fafc',
      borderRadius: 10,
      padding: 15,
      fontSize: 16,
      borderWidth: 1,
      borderColor: '#e5e7eb',
      marginBottom: 20,
      minHeight: 100,
      textAlignVertical: 'top',
    },
    applyLeaveButton: {
      backgroundColor: '#f59e0b',
      paddingVertical: 15,
      borderRadius: 25,
    },
    applyLeaveButtonText: {
      color: 'white',
      fontSize: 16,
      fontWeight: 'bold',
      textAlign: 'center',
    },
    workingHoursSection: {
      marginBottom: 20,
    },
    workingHoursTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      color: '#333',
      marginBottom: 15,
    },
    workingHoursContainer: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    workingHoursItem: {
      backgroundColor: 'white',
      borderRadius: 15,
      padding: 20,
      flex: 0.48,
      alignItems: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 5,
    },
    workingHoursIcon: {
      fontSize: 24,
      marginBottom: 10,
    },
    workingHoursLabel: {
      fontSize: 14,
      color: '#6b7280',
      marginBottom: 5,
    },
    workingHoursValue: {
      fontSize: 18,
      fontWeight: 'bold',
      color: '#333',
    },

    // Attendance Screen
    attendanceContainer: {
      flex: 1,
      backgroundColor: '#6366f1',
    },
    attendanceHeader: {
      paddingHorizontal: 20,
      paddingTop: 50,
      paddingBottom: 30,
    },
    attendanceTitle: {
      fontSize: 28,
      fontWeight: 'bold',
      color: 'white',
      textAlign: 'center',
    },
    attendanceSubtitle: {
      fontSize: 16,
      color: 'rgba(255,255,255,0.8)',
      textAlign: 'center',
      marginTop: 5,
    },
    attendanceContent: {
      flex: 1,
      backgroundColor: '#f8fafc',
      borderTopLeftRadius: 25,
      borderTopRightRadius: 25,
      paddingHorizontal: 20,
      paddingTop: 20,
    },
    attendanceStats: {
      backgroundColor: 'white',
      borderRadius: 15,
      padding: 20,
      marginBottom: 20,
      flexDirection: 'row',
      justifyContent: 'space-between',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 5,
    },
    attendanceStatItem: {
      alignItems: 'center',
      flex: 1,
    },
    attendanceStatNumber: {
      fontSize: 24,
      fontWeight: 'bold',
      color: '#333',
    },
    attendanceStatLabel: {
      fontSize: 12,
      color: '#6b7280',
      marginTop: 5,
      textAlign: 'center',
    },
    attendanceStatDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      marginTop: 5,
    },
    recentAttendance: {
      backgroundColor: 'white',
      borderRadius: 15,
      padding: 20,
      flex: 1,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 5,
    },
    recentHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 20,
    },
    recentTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      color: '#333',
    },
    filterButton: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    filterText: {
      fontSize: 14,
      color: '#6366f1',
    },
    noRecords: {
      alignItems: 'center',
      paddingVertical: 50,
    },
    noRecordsIcon: {
      fontSize: 50,
      marginBottom: 20,
    },
    noRecordsTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      color: '#333',
      marginBottom: 10,
    },
    noRecordsText: {
      fontSize: 14,
      color: '#6b7280',
      textAlign: 'center',
      lineHeight: 20,
    },
    attendanceRecord: {
      borderBottomWidth: 1,
      borderBottomColor: '#f3f4f6',
      paddingVertical: 15,
    },
    recordDate: {
      marginBottom: 10,
    },
    recordDateText: {
      fontSize: 16,
      fontWeight: 'bold',
      color: '#333',
    },
    recordDayText: {
      fontSize: 12,
      color: '#6b7280',
    },
    recordDetails: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 10,
    },
    recordTime: {
      alignItems: 'center',
    },
    timeLabel: {
      fontSize: 12,
      color: '#6b7280',
      marginBottom: 5,
    },
    timeValue: {
      fontSize: 14,
      fontWeight: '600',
      color: '#333',
    },
    statusBadge: {
      alignSelf: 'flex-start',
      paddingHorizontal: 12,
      paddingVertical: 4,
      borderRadius: 12,
    },
    lateBadge: {
      backgroundColor: '#fef2f2',
    },
    onTimeBadge: {
      backgroundColor: '#f0fdf4',
    },
    earlyBadge: {
      backgroundColor: '#fef3c7',
    },
    statusBadgeText: {
      fontSize: 12,
      fontWeight: 'bold',
      color: '#ef4444',
    },

    // Bottom Navigation
    bottomNavigation: {
      flexDirection: 'row',
      backgroundColor: 'white',
      paddingVertical: 15,
      paddingHorizontal: 20,
      borderTopWidth: 1,
      borderTopColor: '#f3f4f6',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: -2 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 10,
    },
    navItem: {
      flex: 1,
      alignItems: 'center',
      paddingVertical: 5,
    },
    activeNavItem: {
      backgroundColor: '#f0f9ff',
      borderRadius: 10,
      paddingVertical: 8,
    },
    navIcon: {
      fontSize: 22,
      marginBottom: 5,
      color: '#6b7280',
    },
    activeNavIcon: {
      color: '#6366f1',
    },
    navText: {
      fontSize: 12,
      color: '#6b7280',
    },
    activeNavText: {
      color: '#6366f1',
      fontWeight: 'bold',
    },

    // Common
    bottomPadding: {
      height: 100,
    },

    // Alert Modal Styles
    alertModalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.7)',
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 30,
    },
    alertModalContainer: {
      backgroundColor: 'white',
      borderRadius: 20,
      padding: 30,
      alignItems: 'center',
      width: '100%',
      maxWidth: 350,
    },
    alertIconContainer: {
      width: 80,
      height: 80,
      borderRadius: 40,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 20,
    },
    alertModalIcon: {
      fontSize: 40,
      color: 'white',
    },
    alertModalTitle: {
      fontSize: 20,
      fontWeight: 'bold',
      color: '#333',
      textAlign: 'center',
      marginBottom: 10,
    },
    alertModalSubtitle: {
      fontSize: 16,
      color: '#6b7280',
      textAlign: 'center',
      marginBottom: 20,
    },
    alertBadge: {
      paddingHorizontal: 15,
      paddingVertical: 5,
      borderRadius: 15,
      marginBottom: 20,
    },
    alertBadgeText: {
      color: 'white',
      fontSize: 12,
      fontWeight: 'bold',
    },
    alertDetails: {
      width: '100%',
      marginBottom: 20,
    },
    alertDetailItem: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 15,
    },
    alertDetailIcon: {
      fontSize: 20,
      marginRight: 15,
      width: 25,
    },
    alertDetailLabel: {
      fontSize: 14,
      color: '#6b7280',
      flex: 1,
    },
    alertDetailValue: {
      fontSize: 14,
      fontWeight: 'bold',
      color: '#333',
    },
    autoCloseText: {
      fontSize: 12,
      color: '#9ca3af',
      marginBottom: 20,
    },
    continueButton: {
      backgroundColor: '#6366f1',
      paddingHorizontal: 30,
      paddingVertical: 12,
      borderRadius: 20,
    },
    continueButtonText: {
      color: 'white',
      fontSize: 14,
      fontWeight: 'bold',
    },

    // Leave Success Modal Styles
    leaveSuccessOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.7)',
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 30,
    },
    leaveSuccessContainer: {
      backgroundColor: 'white',
      borderRadius: 20,
      padding: 30,
      alignItems: 'center',
      width: '100%',
      maxWidth: 350,
    },
    leaveSuccessIconContainer: {
      width: 80,
      height: 80,
      backgroundColor: '#10b981',
      borderRadius: 40,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 20,
    },
    leaveSuccessIcon: {
      fontSize: 40,
      color: 'white',
    },
    leaveSuccessTitle: {
      fontSize: 20,
      fontWeight: 'bold',
      color: '#333',
      textAlign: 'center',
      marginBottom: 10,
    },
    leaveSuccessSubtitle: {
      fontSize: 16,
      color: '#6b7280',
      textAlign: 'center',
      marginBottom: 25,
    },
    leaveSuccessDetails: {
      width: '100%',
      marginBottom: 25,
    },
    leaveSuccessDetailRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 10,
      paddingVertical: 5,
    },
    leaveSuccessDetailLabel: {
      fontSize: 14,
      color: '#6b7280',
      fontWeight: '500',
    },
    leaveSuccessDetailValue: {
      fontSize: 14,
      color: '#333',
      fontWeight: 'bold',
      flex: 1,
      textAlign: 'right',
    },
    leaveSuccessButton: {
      backgroundColor: '#10b981',
      paddingHorizontal: 40,
      paddingVertical: 12,
      borderRadius: 20,
    },
    leaveSuccessButtonText: {
      color: 'white',
      fontSize: 16,
      fontWeight: 'bold',
    },
    // Work from Home Styles
    workFromHomeButton: {
      backgroundColor: '#f59e0b',
      paddingVertical: 15,
      borderRadius: 25,
      marginBottom: 15,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: '#f59e0b',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 4,
    },
    workFromHomeIcon: {
      fontSize: 20,
      marginRight: 10,
    },
    workFromHomeText: {
      color: 'white',
      fontSize: 16,
      fontWeight: 'bold',
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    wfhModalContainer: {
      backgroundColor: 'white',
      borderRadius: 20,
      padding: 0,
      width: width * 0.9,
      maxWidth: 400,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.25,
      shadowRadius: 20,
      elevation: 10,
    },
    wfhModalHeader: {
      backgroundColor: '#6366f1',
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      padding: 25,
      alignItems: 'center',
    },
    wfhModalIcon: {
      fontSize: 40,
      marginBottom: 10,
    },
    wfhModalTitle: {
      fontSize: 24,
      fontWeight: 'bold',
      color: 'white',
      marginBottom: 5,
    },
    wfhModalSubtitle: {
      fontSize: 16,
      color: 'rgba(255,255,255,0.8)',
    },
    wfhModalForm: {
      padding: 25,
    },
    wfhInputContainer: {
      marginBottom: 20,
    },
    wfhInputLabel: {
      fontSize: 16,
      fontWeight: '600',
      color: '#374151',
      marginBottom: 8,
    },
    wfhInput: {
      borderWidth: 2,
      borderColor: '#e5e7eb',
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 12,
      fontSize: 16,
      color: '#111827',
      backgroundColor: '#f9fafb',
    },
    wfhButtonContainer: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: 10,
    },
    wfhCancelButton: {
      flex: 1,
      backgroundColor: '#f3f4f6',
      paddingVertical: 14,
      borderRadius: 12,
      marginRight: 10,
      alignItems: 'center',
    },
    wfhCancelButtonText: {
      color: '#6b7280',
      fontSize: 16,
      fontWeight: '600',
    },
    wfhSubmitButton: {
      flex: 1,
      backgroundColor: '#10b981',
      paddingVertical: 14,
      borderRadius: 12,
      marginLeft: 10,
      alignItems: 'center',
      shadowColor: '#10b981',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 4,
    },
    wfhSubmitButtonText: {
      color: 'white',
      fontSize: 16,
      fontWeight: 'bold',
    },
    wfhSuccessModalContainer: {
      backgroundColor: 'white',
      borderRadius: 20,
      padding: 30,
      width: width * 0.85,
      maxWidth: 350,
      alignItems: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.25,
      shadowRadius: 20,
      elevation: 10,
    },
    wfhSuccessContent: {
      alignItems: 'center',
    },
    wfhSuccessIcon: {
      fontSize: 60,
      marginBottom: 20,
    },
    wfhSuccessTitle: {
      fontSize: 24,
      fontWeight: 'bold',
      color: '#10b981',
      marginBottom: 15,
      textAlign: 'center',
    },
    wfhSuccessMessage: {
      fontSize: 16,
      color: '#6b7280',
      textAlign: 'center',
      lineHeight: 24,
      marginBottom: 25,
    },
    wfhSuccessButton: {
      backgroundColor: '#10b981',
      paddingHorizontal: 30,
      paddingVertical: 14,
      borderRadius: 25,
      shadowColor: '#10b981',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 4,
    },
    wfhSuccessButtonText: {
      color: 'white',
      fontSize: 16,
      fontWeight: 'bold',
    },
    datePickerButton: {
      borderWidth: 2,
      borderColor: '#e5e7eb',
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 12,
      backgroundColor: '#f9fafb',
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    datePickerText: {
      fontSize: 16,
      color: '#111827',
    },
    datePickerIcon: {
      fontSize: 20,
    },
    workCompletedModalContainer: {
      backgroundColor: 'white',
      borderRadius: 20,
      padding: 30,
      width: width * 0.85,
      maxWidth: 350,
      alignItems: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.25,
      shadowRadius: 20,
      elevation: 10,
    },
    workCompletedContent: {
      alignItems: 'center',
    },
    workCompletedIcon: {
      fontSize: 60,
      marginBottom: 20,
    },
    workCompletedTitle: {
      fontSize: 24,
      fontWeight: 'bold',
      color: '#10b981',
      marginBottom: 15,
      textAlign: 'center',
    },
    workCompletedMessage: {
      fontSize: 16,
      color: '#6b7280',
      textAlign: 'center',
      lineHeight: 24,
      marginBottom: 25,
    },
    workCompletedButton: {
      backgroundColor: '#10b981',
      paddingHorizontal: 30,
      paddingVertical: 14,
      borderRadius: 25,
      shadowColor: '#10b981',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 4,
    },
    workCompletedButtonText: {
      color: 'white',
      fontSize: 16,
      fontWeight: 'bold',
    },
    checkoutAlertContainer: {
      backgroundColor: 'white',
      borderRadius: 20,
      padding: 25,
      width: width * 0.85,
      maxWidth: 350,
      alignItems: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.25,
      shadowRadius: 20,
      elevation: 10,
    },
    checkoutAlertContent: {
      alignItems: 'center',
    },
    checkoutAlertIcon: {
      fontSize: 50,
      marginBottom: 15,
    },
    checkoutAlertTitle: {
      fontSize: 20,
      fontWeight: 'bold',
      color: '#1e293b',
      marginBottom: 10,
      textAlign: 'center',
    },
    checkoutAlertTime: {
      fontSize: 16,
      color: '#6366f1',
      fontWeight: '600',
      marginBottom: 8,
    },
    checkoutAlertLocation: {
      fontSize: 14,
      color: '#6b7280',
      marginBottom: 15,
      textAlign: 'center',
    },
    checkoutAlertCountdown: {
      fontSize: 12,
      color: '#9ca3af',
      marginBottom: 20,
    },
    checkoutAlertButton: {
      backgroundColor: '#6366f1',
      paddingHorizontal: 25,
      paddingVertical: 12,
      borderRadius: 20,
      shadowColor: '#6366f1',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 4,
    },
    checkoutAlertButtonText: {
      color: 'white',
      fontSize: 14,
      fontWeight: 'bold',
    },

    // Status Confirmation Modal
    statusConfirmationModalContainer: {
      backgroundColor: 'white',
      borderRadius: 20,
      padding: 30,
      margin: 20,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.25,
      shadowRadius: 20,
      elevation: 10,
    },
    statusConfirmationContent: {
      alignItems: 'center',
    },
    statusConfirmationIcon: {
      fontSize: 50,
      marginBottom: 20,
    },
    statusConfirmationTitle: {
      fontSize: 24,
      fontWeight: 'bold',
      color: '#1f2937',
      marginBottom: 10,
      textAlign: 'center',
    },
    statusConfirmationMessage: {
      fontSize: 16,
      color: '#6b7280',
      textAlign: 'center',
      marginBottom: 30,
      lineHeight: 22,
    },
    statusConfirmationButtonContainer: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      width: '100%',
      gap: 15,
    },
    statusConfirmationNoButton: {
      flex: 1,
      backgroundColor: '#ef4444',
      paddingVertical: 15,
      paddingHorizontal: 25,
      borderRadius: 12,
      alignItems: 'center',
      shadowColor: '#ef4444',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 4,
    },
    statusConfirmationNoButtonText: {
      color: 'white',
      fontSize: 16,
      fontWeight: 'bold',
      letterSpacing: 1,
    },
    statusConfirmationYesButton: {
      flex: 1,
      backgroundColor: '#10b981',
      paddingVertical: 15,
      paddingHorizontal: 25,
      borderRadius: 12,
      alignItems: 'center',
      shadowColor: '#10b981',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 4,
    },
    statusConfirmationYesButtonText: {
      color: 'white',
      fontSize: 16,
      fontWeight: 'bold',
      letterSpacing: 1,
    },
  });

export default App;