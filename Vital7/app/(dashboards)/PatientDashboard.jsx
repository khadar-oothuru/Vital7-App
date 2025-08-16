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

export default function PatientDashboard() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [appointments, setAppointments] = useState([]);
  const [vitals, setVitals] = useState({
    heartRate: null,
    bloodPressure: null,
    temperature: null,
    weight: null,
    lastUpdated: null,
  });
  const [medications, setMedications] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalConfig, setModalConfig] = useState({});

  useEffect(() => {
    loadPatientData();
  }, []);

  const loadPatientData = async () => {
    try {
      // Simulate loading patient data
      // In a real app, these would be API calls
      setAppointments([
        {
          id: 1,
          doctor: "Dr. Smith",
          specialty: "Cardiology",
          date: "2024-01-20",
          time: "10:00 AM",
          status: "upcoming",
        },
        {
          id: 2,
          doctor: "Dr. Johnson",
          specialty: "General Practice",
          date: "2024-01-15",
          time: "2:00 PM",
          status: "completed",
        },
      ]);

      setVitals({
        heartRate: 72,
        bloodPressure: "120/80",
        temperature: 98.6,
        weight: 165,
        lastUpdated: new Date().toISOString(),
      });

      setMedications([
        {
          id: 1,
          name: "Lisinopril",
          dosage: "10mg",
          frequency: "Once daily",
          nextDue: "8:00 AM",
        },
        {
          id: 2,
          name: "Metformin",
          dosage: "500mg",
          frequency: "Twice daily",
          nextDue: "12:00 PM",
        },
      ]);
    } catch (error) {
      console.error("Failed to load patient data:", error);
      Alert.alert("Error", "Failed to load patient data");
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadPatientData();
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

  const VitalCard = ({ title, value, unit, color }) => (
    <View style={[styles.vitalCard, { borderLeftColor: color }]}>
      <Text style={styles.vitalTitle}>{title}</Text>
      <Text style={styles.vitalValue}>
        {value} {unit && <Text style={styles.vitalUnit}>{unit}</Text>}
      </Text>
    </View>
  );

  const AppointmentCard = ({ appointment }) => (
    <View style={styles.appointmentCard}>
      <View style={styles.appointmentHeader}>
        <Text style={styles.doctorName}>{appointment.doctor}</Text>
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
      <Text style={styles.specialty}>{appointment.specialty}</Text>
      <Text style={styles.appointmentDateTime}>
        {appointment.date} at {appointment.time}
      </Text>
    </View>
  );

  const MedicationCard = ({ medication }) => (
    <View style={styles.medicationCard}>
      <View style={styles.medicationHeader}>
        <Text style={styles.medicationName}>{medication.name}</Text>
        <Text style={styles.dosage}>{medication.dosage}</Text>
      </View>
      <Text style={styles.frequency}>{medication.frequency}</Text>
      <Text style={styles.nextDue}>Next due: {medication.nextDue}</Text>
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
            <Text style={styles.welcomeText}>Hello,</Text>
            <Text style={styles.userName}>
              {user?.first_name} {user?.last_name}
            </Text>
            <Text style={styles.roleText}>Patient</Text>
          </View>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActionsContainer}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickActionsGrid}>
            <TouchableOpacity style={styles.quickActionButton}>
              <Text style={styles.quickActionText}>Book Appointment</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.quickActionButton}>
              <Text style={styles.quickActionText}>Message Doctor</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.quickActionButton}>
              <Text style={styles.quickActionText}>View Records</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.quickActionButton}>
              <Text style={styles.quickActionText}>Emergency</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Current Vitals */}
        <View style={styles.vitalsContainer}>
          <Text style={styles.sectionTitle}>Current Vitals</Text>
          <View style={styles.vitalsGrid}>
            <VitalCard
              title="Heart Rate"
              value={vitals.heartRate}
              unit="bpm"
              color="#EF4444"
            />
            <VitalCard
              title="Blood Pressure"
              value={vitals.bloodPressure}
              unit="mmHg"
              color="#3B82F6"
            />
            <VitalCard
              title="Temperature"
              value={vitals.temperature}
              unit="°F"
              color="#F59E0B"
            />
            <VitalCard
              title="Weight"
              value={vitals.weight}
              unit="lbs"
              color="#10B981"
            />
          </View>
          {vitals.lastUpdated && (
            <Text style={styles.lastUpdated}>
              Last updated: {new Date(vitals.lastUpdated).toLocaleString()}
            </Text>
          )}
        </View>

        {/* Upcoming Appointments */}
        <View style={styles.appointmentsContainer}>
          <Text style={styles.sectionTitle}>Appointments</Text>
          {appointments.map((appointment) => (
            <AppointmentCard key={appointment.id} appointment={appointment} />
          ))}
        </View>

        {/* Medications */}
        <View style={styles.medicationsContainer}>
          <Text style={styles.sectionTitle}>Current Medications</Text>
          {medications.map((medication) => (
            <MedicationCard key={medication.id} medication={medication} />
          ))}
        </View>

        {/* Health Tips */}
        <View style={styles.tipsContainer}>
          <Text style={styles.sectionTitle}>Health Tips</Text>
          <View style={styles.tipCard}>
            <Text style={styles.tipText}>
              💧 Remember to drink at least 8 glasses of water daily for optimal
              health.
            </Text>
          </View>
          <View style={styles.tipCard}>
            <Text style={styles.tipText}>
              🚶‍♂️ Try to walk for 30 minutes daily to maintain cardiovascular
              health.
            </Text>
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
    color: "#10B981",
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
  quickActionsContainer: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#111827",
    marginBottom: 16,
  },
  quickActionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  quickActionButton: {
    backgroundColor: "#3B82F6",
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
  },
  vitalsContainer: {
    padding: 20,
  },
  vitalsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  vitalCard: {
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
  vitalTitle: {
    fontSize: 14,
    color: "#6B7280",
    marginBottom: 8,
  },
  vitalValue: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#111827",
  },
  vitalUnit: {
    fontSize: 16,
    color: "#6B7280",
  },
  lastUpdated: {
    fontSize: 12,
    color: "#9CA3AF",
    textAlign: "center",
    marginTop: 8,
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
    marginBottom: 8,
  },
  doctorName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#111827",
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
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
  specialty: {
    fontSize: 14,
    color: "#6B7280",
    marginBottom: 4,
  },
  appointmentDateTime: {
    fontSize: 14,
    color: "#111827",
  },
  medicationsContainer: {
    padding: 20,
  },
  medicationCard: {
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
  medicationHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  medicationName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#111827",
  },
  dosage: {
    fontSize: 14,
    color: "#6B7280",
    fontWeight: "500",
  },
  frequency: {
    fontSize: 14,
    color: "#6B7280",
    marginBottom: 4,
  },
  nextDue: {
    fontSize: 14,
    color: "#F59E0B",
    fontWeight: "500",
  },
  tipsContainer: {
    padding: 20,
    paddingBottom: 40,
  },
  tipCard: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: "#10B981",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  tipText: {
    fontSize: 14,
    color: "#374151",
    lineHeight: 20,
  },
});
