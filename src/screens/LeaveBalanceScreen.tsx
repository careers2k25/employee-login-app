import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import {StackNavigationProp} from '@react-navigation/stack';

const {width} = Dimensions.get('window');

type RootStackParamList = {
  Login: undefined;
  Dashboard: {employeeId: string};
  LeaveBalance: undefined;
  LeaveRequest: undefined;
};

type LeaveBalanceScreenNavigationProp = StackNavigationProp<RootStackParamList, 'LeaveBalance'>;

interface Props {
  navigation: LeaveBalanceScreenNavigationProp;
}

interface LeaveData {
  type: string;
  available: number;
  used: number;
  total: number;
  color: string;
  icon: string;
}

interface LeaveHistory {
  date: string;
  type: string;
  days: number;
  status: string;
  reason: string;
}

const LeaveBalanceScreen: React.FC<Props> = ({navigation}) => {
  const leaveData: LeaveData[] = [
    {
      type: 'Sick Leave',
      available: 14,
      used: 6,
      total: 20,
      color: '#4CAF50',
      icon: '🏥',
    },
    {
      type: 'Casual Leave',
      available: 12,
      used: 8,
      total: 20,
      color: '#FF9800',
      icon: '🏖️',
    },
    {
      type: 'Annual Leave',
      available: 4,
      used: 16,
      total: 20,
      color: '#F44336',
      icon: '✈️',
    },
    {
      type: 'Maternity Leave',
      available: 90,
      used: 0,
      total: 90,
      color: '#E91E63',
      icon: '👶',
    },
  ];

  const recentLeaveHistory: LeaveHistory[] = [
    {
      date: '15-20 Jan 2025',
      type: 'Sick Leave',
      days: 3,
      status: 'Approved',
      reason: 'Fever and cold',
    },
    {
      date: '05 Jan 2025',
      type: 'Casual Leave',
      days: 1,
      status: 'Approved',
      reason: 'Personal work',
    },
    {
      date: '20-24 Dec 2024',
      type: 'Annual Leave',
      days: 5,
      status: 'Approved',
      reason: 'Family vacation',
    },
  ];

  const getStatusColor = (status: string): string => {
    switch (status) {
      case 'Approved':
        return '#4CAF50';
      case 'Pending':
        return '#FF9800';
      case 'Rejected':
        return '#F44336';
      default:
        return '#666';
    }
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Leave Request</Text>
        <Text style={styles.headerSubtitle}>Apply for your leave</Text>
      </View>

      {/* Leave Balance Section */}
      <View style={styles.leaveBalanceSection}>
        <Text style={styles.leaveBalanceTitle}>Leave Balance</Text>
        <View style={styles.leaveBalanceContainer}>
          <View style={styles.leaveBalanceItem}>
            <View style={[styles.leaveBalanceCircle, {backgroundColor: '#10b981'}]}>
              <Text style={styles.leaveBalanceNumber}>14</Text>
            </View>
            <Text style={styles.leaveBalanceLabel}>Sick Leave</Text>
          </View>
          <View style={styles.leaveBalanceItem}>
            <View style={[styles.leaveBalanceCircle, {backgroundColor: '#f59e0b'}]}>
              <Text style={styles.leaveBalanceNumber}>12</Text>
            </View>
            <Text style={styles.leaveBalanceLabel}>Casual Leave</Text>
          </View>
          <View style={styles.leaveBalanceItem}>
            <View style={[styles.leaveBalanceCircle, {backgroundColor: '#ef4444'}]}>
              <Text style={styles.leaveBalanceNumber}>4</Text>
            </View>
            <Text style={styles.leaveBalanceLabel}>Annual Leave</Text>
          </View>
        </View>
      </View>

      {/* Recent Leave History */}
      <View style={styles.historyContainer}>
        <Text style={styles.sectionTitle}>Recent Leave History</Text>
        {recentLeaveHistory.map((item, index) => (
          <View key={index} style={styles.historyItem}>
            <View style={styles.historyHeader}>
              <Text style={styles.historyDate}>{item.date}</Text>
              <View
                style={[
                  styles.statusBadge,
                  {backgroundColor: getStatusColor(item.status)},
                ]}>
                <Text style={styles.statusText}>{item.status}</Text>
              </View>
            </View>
            <Text style={styles.historyType}>{item.type}</Text>
            <Text style={styles.historyReason}>{item.reason}</Text>
            <Text style={styles.historyDays}>{item.days} day(s)</Text>
          </View>
        ))}
      </View>

      {/* Apply Leave Button */}
      <TouchableOpacity
        style={styles.applyButton}
        onPress={() => navigation.navigate('LeaveRequest')}>
        <Text style={styles.applyButtonText}>Apply for Leave</Text>
      </TouchableOpacity>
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
  balanceContainer: {
    padding: 20,
    marginTop: -20,
  },
  leaveCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  leaveIcon: {
    fontSize: 24,
  },
  leaveInfo: {
    flex: 1,
  },
  leaveType: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 4,
  },
  leaveSubtext: {
    fontSize: 14,
    color: '#64748b',
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  progressBar: {
    flex: 1,
    height: 8,
    backgroundColor: '#e2e8f0',
    borderRadius: 4,
    marginRight: 12,
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748b',
    minWidth: 35,
  },
  balanceRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  balanceItem: {
    alignItems: 'center',
  },
  balanceNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  balanceLabel: {
    fontSize: 12,
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  historyContainer: {
    padding: 20,
    paddingTop: 0,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 16,
  },
  historyItem: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  historyDate: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e293b',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: 'white',
  },
  historyType: {
    fontSize: 16,
    fontWeight: '600',
    color: '#3730a3',
    marginBottom: 4,
  },
  historyReason: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 4,
  },
  historyDays: {
    fontSize: 12,
    color: '#64748b',
    fontStyle: 'italic',
  },
  applyButton: {
    backgroundColor: '#6366f1',
    marginHorizontal: 20,
    marginBottom: 30,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#6366f1',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  applyButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  leaveBalanceSection: {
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
    alignItems: 'center',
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
    marginBottom: 12,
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
    fontWeight: '500',
  },
});

export default LeaveBalanceScreen;