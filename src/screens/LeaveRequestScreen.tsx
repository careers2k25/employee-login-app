import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import {StackNavigationProp} from '@react-navigation/stack';

type RootStackParamList = {
  Login: undefined;
  Dashboard: {employeeId: string};
  LeaveBalance: undefined;
  LeaveRequest: undefined;
};

type LeaveRequestScreenNavigationProp = StackNavigationProp<RootStackParamList, 'LeaveRequest'>;

interface Props {
  navigation: LeaveRequestScreenNavigationProp;
}

interface LeaveType {
  id: string;
  name: string;
  icon: string;
  color: string;
}

const LeaveRequestScreen: React.FC<Props> = ({navigation}) => {
  const [selectedLeaveType, setSelectedLeaveType] = useState<string>('');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [reason, setReason] = useState<string>('');

  const leaveTypes: LeaveType[] = [
    {id: 'sick', name: 'Sick Leave', icon: '🏥', color: '#4CAF50'},
    {id: 'casual', name: 'Casual Leave', icon: '🏖️', color: '#FF9800'},
    {id: 'annual', name: 'Annual Leave', icon: '✈️', color: '#F44336'},
    {id: 'maternity', name: 'Maternity Leave', icon: '👶', color: '#E91E63'},
  ];

  const handleSubmit = (): void => {
    if (!selectedLeaveType || !startDate || !endDate || !reason.trim()) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    Alert.alert(
      'Leave Request Submitted',
      'Your leave request has been submitted successfully and is pending approval.',
      [
        {
          text: 'OK',
          onPress: () => navigation.goBack(),
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Leave Request</Text>
        <Text style={styles.headerSubtitle}>Apply for your leave</Text>
      </View>

      <View style={styles.formContainer}>
        {/* Leave Type Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Leave Type *</Text>
          <View style={styles.leaveTypeGrid}>
            {leaveTypes.map((type) => (
              <TouchableOpacity
                key={type.id}
                style={[
                  styles.leaveTypeCard,
                  selectedLeaveType === type.id && styles.selectedLeaveType,
                ]}
                onPress={() => setSelectedLeaveType(type.id)}>
                <Text style={styles.leaveTypeIcon}>{type.icon}</Text>
                <Text
                  style={[
                    styles.leaveTypeName,
                    selectedLeaveType === type.id && styles.selectedLeaveTypeName,
                  ]}>
                  {type.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Date Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Leave Duration *</Text>
          <View style={styles.dateRow}>
            <View style={styles.dateInput}>
              <Text style={styles.dateLabel}>From Date</Text>
              <TouchableOpacity style={styles.dateButton}>
                <TextInput
                  style={styles.dateText}
                  placeholder="DD/MM/YYYY"
                  value={startDate}
                  onChangeText={setStartDate}
                />
              </TouchableOpacity>
            </View>
            <View style={styles.dateInput}>
              <Text style={styles.dateLabel}>To Date</Text>
              <TouchableOpacity style={styles.dateButton}>
                <TextInput
                  style={styles.dateText}
                  placeholder="DD/MM/YYYY"
                  value={endDate}
                  onChangeText={setEndDate}
                />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Reason */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Reason *</Text>
          <TextInput
            style={styles.reasonInput}
            placeholder="Please provide a reason for your leave request..."
            multiline
            numberOfLines={4}
            value={reason}
            onChangeText={setReason}
            textAlignVertical="top"
          />
        </View>

        {/* Leave Balance Info */}
        <View style={styles.balanceInfo}>
          <Text style={styles.balanceTitle}>Your Leave Balance</Text>
          <View style={styles.balanceRow}>
            <View style={styles.balanceItem}>
              <Text style={styles.balanceNumber}>14</Text>
              <Text style={styles.balanceLabel}>Sick Leave</Text>
            </View>
            <View style={styles.balanceItem}>
              <Text style={styles.balanceNumber}>12</Text>
              <Text style={styles.balanceLabel}>Casual Leave</Text>
            </View>
            <View style={styles.balanceItem}>
              <Text style={styles.balanceNumber}>4</Text>
              <Text style={styles.balanceLabel}>Annual Leave</Text>
            </View>
          </View>
        </View>

        {/* Submit Button */}
        <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
          <Text style={styles.submitButtonText}>Submit Leave Request</Text>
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
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 5,
  },
  headerSubtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.8)',
  },
  formContainer: {
    padding: 20,
    marginTop: -20,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 12,
  },
  leaveTypeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  leaveTypeCard: {
    width: '48%',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  selectedLeaveType: {
    borderColor: '#6366f1',
    backgroundColor: '#f0f4ff',
  },
  leaveTypeIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  leaveTypeName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748b',
    textAlign: 'center',
  },
  selectedLeaveTypeName: {
    color: '#6366f1',
  },
  dateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dateInput: {
    width: '48%',
  },
  dateLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748b',
    marginBottom: 8,
  },
  dateButton: {
    backgroundColor: 'white',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  dateText: {
    padding: 12,
    fontSize: 16,
    color: '#1e293b',
  },
  reasonInput: {
    backgroundColor: 'white',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 12,
    fontSize: 16,
    color: '#1e293b',
    minHeight: 100,
  },
  balanceInfo: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  balanceTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 16,
    textAlign: 'center',
  },
  balanceRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  balanceItem: {
    alignItems: 'center',
  },
  balanceNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#6366f1',
    marginBottom: 4,
  },
  balanceLabel: {
    fontSize: 12,
    color: '#64748b',
    textAlign: 'center',
  },
  submitButton: {
    backgroundColor: '#6366f1',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#6366f1',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  submitButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default LeaveRequestScreen;