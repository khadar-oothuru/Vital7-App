import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useAuth } from "../../context/AuthContext";
import Modal, { modalConfigs } from "../../components/common/Modal";

export default function DoctorDashboard() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [stats, setStats] = useState({
    todayAppointments: 0,
    totalPatients: 0,
    completedToday: 0,
    pendingTasks: 0,
  });
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalConfig, setModalConfig] = useState({});

  useEffect(() => {
    loadDoctorData();
  }, []);

  const loadDoctorData = async () => {
    try {
      // Simulate loading doctor data
      // In a real app, these would be API calls
      const todayAppointments = [
        {
          id: 1,
          patient: "John Doe",
          time: "9:00 AM",
          type: "Follow-up",
          status: "upcoming",
          duration: "30 min",
        },
        {
          id: 2,
          patient: "Jane Smith",
          time: "10:30 AM",
          type: "Consultation",
          status: "completed",
          duration: "45 min",
        },
        {
          id: 3,
          patient: "Bob Wilson",
          time: "2:00 PM",
          type: "Check-up",
          status: "upcoming",
          duration: "30 min",
        },
      ];

      const recentPatients = [
        {
          id: 1,
          name: "John Doe",
          age: 45,
          condition: "Hypertension",
          lastVisit: "2024-01-15",
          status: "stable",
        },
        {
          id: 2,
          name: "Jane Smith",
          age: 32,
          condition: "Diabetes",
          lastVisit: "2024-01-10",
          status: "monitoring",
        },
        {
          id: 3,
          name: "Bob Wilson",
          age: 58,
          condition: "Heart Disease",
          lastVisit: "2024-01-08",
          status: "critical",
        },
      ];

      setAppointments(todayAppointments);
      setPatients(recentPatients);
      setStats({
        todayAppointments: todayAppointments.length,
        totalPatients: 156,
        completedToday: todayAppointments.filter(
          (a) => a.status === "completed"
        ).length,
        pendingTasks: 7,
      });
    } catch (error) {
      console.error("Failed to load doctor data:", error);
      Alert.alert("Error", "Failed to load doctor data");
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadDoctorData();
    setRefreshing(false);
  };

  const handleLogout = () => {
    setModalConfig({
      ...modalConfigs.confirmation,
      title: "Logout Confirmation",
      message:
        "Are you sure you want to logout? You will need to sign in again to access your dashboard.",
      primaryButtonText: "Logout",
      onPrimaryPress: async () => {
        setModalVisible(false);
        try {
          await logout();
          // Navigate to authentication screen
          router.replace("/AuthScreen");
        } catch (error) {
          console.error("Logout error:", error);
          // Even if logout fails, redirect to auth screen
          router.replace("/AuthScreen");
        }
      },
      onSecondaryPress: () => setModalVisible(false),
    });
    setModalVisible(true);
  };

  const StatCard = ({ title, value, color, subtitle }) => (
    <View style={[styles.statCard, { borderLeftColor: color }]}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statTitle}>{title}</Text>
      {subtitle && <Text style={styles.statSubtitle}>{subtitle}</Text>}
    </View>
  );

  const AppointmentCard = ({ appointment }) => (
    <View style={styles.appointmentCard}>
      <View style={styles.appointmentHeader}>
        <View>
          <Text style={styles.patientName}>{appointment.patient}</Text>
          <Text style={styles.appointmentType}>{appointment.type}</Text>
        </View>
        <View style={styles.appointmentTime}>
          <Text style={styles.timeText}>{appointment.time}</Text>
          <Text style={styles.durationText}>{appointment.duration}</Text>
        </View>
      </View>
      <View
        style={[
          styles.statusBadge,
          appointment.status === "upcoming"
            ? styles.upcomingBadge
            : styles.completedBadge,
        ]}
      >
        <Text style={styles.statusText}>
          {appointment.status.toUpperCase()}
        </Text>
      </View>
    </View>
  );

  const PatientCard = ({ patient }) => (
    <View style={styles.patientCard}>
      <View style={styles.patientHeader}>
        <View>
          <Text style={styles.patientName}>{patient.name}</Text>
          <Text style={styles.patientAge}>Age: {patient.age}</Text>
        </View>
        <View
          style={[
            styles.statusIndicator,
            patient.status === "stable"
              ? styles.stableStatus
              : patient.status === "monitoring"
              ? styles.monitoringStatus
              : styles.criticalStatus,
          ]}
        >
          <Text style={styles.statusIndicatorText}>
            {patient.status.toUpperCase()}
          </Text>
        </View>
      </View>
      <Text style={styles.condition}>{patient.condition}</Text>
      <Text style={styles.lastVisit}>
        Last visit: {new Date(patient.lastVisit).toLocaleDateString()}
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.welcomeText}>Good morning,</Text>
            <Text style={styles.userName}>
              Dr. {user?.first_name} {user?.last_name}
            </Text>
            <Text style={styles.roleText}>Physician</Text>
          </View>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>

        {/* Quick Stats */}
        <View style={styles.statsContainer}>
          <Text style={styles.sectionTitle}>Today's Overview</Text>
          <View style={styles.statsGrid}>
            <StatCard
              title="Appointments"
              value={stats.todayAppointments}
              color="#3B82F6"
              subtitle="Today"
            />
            <StatCard
              title="Completed"
              value={stats.completedToday}
              color="#10B981"
              subtitle="Today"
            />
            <StatCard
              title="Total Patients"
              value={stats.totalPatients}
              color="#8B5CF6"
            />
            <StatCard
              title="Pending Tasks"
              value={stats.pendingTasks}
              color="#F59E0B"
            />
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActionsContainer}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickActionsGrid}>
            <TouchableOpacity style={styles.quickActionButton}>
              <Text style={styles.quickActionText}>Add Patient</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.quickActionButton}>
              <Text style={styles.quickActionText}>Schedule Appointment</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.quickActionButton}>
              <Text style={styles.quickActionText}>View Records</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.quickActionButton}>
              <Text style={styles.quickActionText}>Prescriptions</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Today's Appointments */}
        <View style={styles.appointmentsContainer}>
          <Text style={styles.sectionTitle}>Today's Appointments</Text>
          {appointments.map((appointment) => (
            <AppointmentCard key={appointment.id} appointment={appointment} />
          ))}
        </View>

        {/* Recent Patients */}
        <View style={styles.patientsContainer}>
          <Text style={styles.sectionTitle}>Recent Patients</Text>
          {patients.map((patient) => (
            <PatientCard key={patient.id} patient={patient} />
          ))}
        </View>

        {/* Medical Notes */}
        <View style={styles.notesContainer}>
          <Text style={styles.sectionTitle}>Medical Notes</Text>
          <TouchableOpacity style={styles.noteButton}>
            <Text style={styles.noteButtonText}>Add New Note</Text>
          </TouchableOpacity>
          <View style={styles.noteCard}>
            <Text style={styles.noteTitle}>Patient Follow-up Required</Text>
            <Text style={styles.noteText}>
              Review John Doe's blood pressure readings from last week. Consider
              adjusting medication dosage.
            </Text>
            <Text style={styles.noteDate}>2 hours ago</Text>
          </View>
        </View>
      </ScrollView>

      {/* Logout Confirmation Modal */}
      <Modal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        {...modalConfig}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  welcomeText: {
    fontSize: 16,
    color: "#6B7280",
  },
  userName: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#111827",
    marginTop: 4,
  },
  roleText: {
    fontSize: 14,
    color: "#8B5CF6",
    fontWeight: "500",
  },
  logoutButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: "#EF4444",
    borderRadius: 6,
  },
  logoutText: {
    color: "#FFFFFF",
    fontWeight: "500",
  },
  statsContainer: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#111827",
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  statCard: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 8,
    borderLeftWidth: 4,
    marginBottom: 12,
    width: "48%",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  statValue: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#111827",
  },
  statTitle: {
    fontSize: 14,
    color: "#6B7280",
    marginTop: 4,
  },
  statSubtitle: {
    fontSize: 12,
    color: "#9CA3AF",
  },
  quickActionsContainer: {
    padding: 20,
  },
  quickActionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  quickActionButton: {
    backgroundColor: "#8B5CF6",
    padding: 16,
    borderRadius: 8,
    width: "48%",
    marginBottom: 12,
    alignItems: "center",
  },
  quickActionText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "500",
    textAlign: "center",
  },
  appointmentsContainer: {
    padding: 20,
  },
  appointmentCard: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  appointmentHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  patientName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#111827",
  },
  appointmentType: {
    fontSize: 14,
    color: "#6B7280",
    marginTop: 2,
  },
  appointmentTime: {
    alignItems: "flex-end",
  },
  timeText: {
    fontSize: 16,
    fontWeight: "500",
    color: "#111827",
  },
  durationText: {
    fontSize: 12,
    color: "#6B7280",
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    alignSelf: "flex-start",
  },
  upcomingBadge: {
    backgroundColor: "#DBEAFE",
  },
  completedBadge: {
    backgroundColor: "#D1FAE5",
  },
  statusText: {
    fontSize: 12,
    fontWeight: "500",
    color: "#374151",
  },
  patientsContainer: {
    padding: 20,
  },
  patientCard: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  patientHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  patientAge: {
    fontSize: 14,
    color: "#6B7280",
  },
  statusIndicator: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  stableStatus: {
    backgroundColor: "#D1FAE5",
  },
  monitoringStatus: {
    backgroundColor: "#FEF3C7",
  },
  criticalStatus: {
    backgroundColor: "#FEE2E2",
  },
  statusIndicatorText: {
    fontSize: 12,
    fontWeight: "500",
    color: "#374151",
  },
  condition: {
    fontSize: 14,
    color: "#6B7280",
    marginBottom: 4,
  },
  lastVisit: {
    fontSize: 12,
    color: "#9CA3AF",
  },
  notesContainer: {
    padding: 20,
    paddingBottom: 40,
  },
  noteButton: {
    backgroundColor: "#3B82F6",
    padding: 12,
    borderRadius: 6,
    alignItems: "center",
    marginBottom: 16,
  },
  noteButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "500",
  },
  noteCard: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: "#F59E0B",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  noteTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#111827",
    marginBottom: 8,
  },
  noteText: {
    fontSize: 14,
    color: "#6B7280",
    lineHeight: 20,
    marginBottom: 8,
  },
  noteDate: {
    fontSize: 12,
    color: "#9CA3AF",
  },
});
