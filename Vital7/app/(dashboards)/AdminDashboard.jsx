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
import apiClient from "../../api/client";

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalPatients: 0,
    totalDoctors: 0,
    totalAdmins: 0,
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalConfig, setModalConfig] = useState({});

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      await Promise.all([loadUsers(), loadStats()]);
    } catch (error) {
      console.error("Failed to load dashboard data:", error);
      Alert.alert("Error", "Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async () => {
    try {
      const response = await apiClient.get("/api/accounts/users/");
      setUsers(response.results || response);
    } catch (error) {
      console.error("Failed to load users:", error);
    }
  };

  const loadStats = async () => {
    try {
      const response = await apiClient.get("/api/accounts/users/");
      const userList = response.results || response;

      const statsData = {
        totalUsers: userList.length,
        totalPatients: userList.filter((u) => u.role === "patient").length,
        totalDoctors: userList.filter((u) => u.role === "doctor").length,
        totalAdmins: userList.filter((u) => u.role === "admin").length,
      };

      setStats(statsData);
    } catch (error) {
      console.error("Failed to load stats:", error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadDashboardData();
    setRefreshing(false);
  };

  const handleLogout = () => {
    setModalConfig({
      ...modalConfigs.confirmation,
      title: "Logout Confirmation",
      message:
        "Are you sure you want to logout? You will need to sign in again to access the admin dashboard.",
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

  const StatCard = ({ title, value, color }) => (
    <View style={[styles.statCard, { borderLeftColor: color }]}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statTitle}>{title}</Text>
    </View>
  );

  const UserCard = ({ user }) => (
    <View style={styles.userCard}>
      <View style={styles.userHeader}>
        <Text style={styles.userName}>
          {user.first_name} {user.last_name}
        </Text>
        <View style={[styles.roleBadge, styles[`${user.role}Badge`]]}>
          <Text style={styles.roleText}>{user.role.toUpperCase()}</Text>
        </View>
      </View>
      <Text style={styles.userEmail}>{user.email}</Text>
      {user.phone && <Text style={styles.userPhone}>{user.phone}</Text>}
      <Text style={styles.userDate}>
        Joined: {new Date(user.date_joined).toLocaleDateString()}
      </Text>
    </View>
  );

  if (loading && !refreshing) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text>Loading dashboard...</Text>
        </View>
      </SafeAreaView>
    );
  }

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
            <Text style={styles.welcomeText}>Welcome back,</Text>
            <Text style={styles.userName}>
              {user?.first_name} {user?.last_name}
            </Text>
            <Text style={styles.roleText}>Administrator</Text>
          </View>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>

        {/* Statistics */}
        <View style={styles.statsContainer}>
          <Text style={styles.sectionTitle}>System Overview</Text>
          <View style={styles.statsGrid}>
            <StatCard
              title="Total Users"
              value={stats.totalUsers}
              color="#3B82F6"
            />
            <StatCard
              title="Patients"
              value={stats.totalPatients}
              color="#10B981"
            />
            <StatCard
              title="Doctors"
              value={stats.totalDoctors}
              color="#8B5CF6"
            />
            <StatCard
              title="Admins"
              value={stats.totalAdmins}
              color="#F59E0B"
            />
          </View>
        </View>

        {/* Recent Users */}
        <View style={styles.usersContainer}>
          <Text style={styles.sectionTitle}>Recent Users</Text>
          {users.slice(0, 10).map((user) => (
            <UserCard key={user.id} user={user} />
          ))}
        </View>

        {/* Admin Actions */}
        <View style={styles.actionsContainer}>
          <Text style={styles.sectionTitle}>Admin Actions</Text>
          <TouchableOpacity style={styles.actionButton}>
            <Text style={styles.actionButtonText}>Manage Users</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton}>
            <Text style={styles.actionButtonText}>System Settings</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton}>
            <Text style={styles.actionButtonText}>View Reports</Text>
          </TouchableOpacity>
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
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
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
    color: "#F59E0B",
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
  usersContainer: {
    padding: 20,
  },
  userCard: {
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
  userHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  userEmail: {
    fontSize: 14,
    color: "#6B7280",
    marginBottom: 4,
  },
  userPhone: {
    fontSize: 14,
    color: "#6B7280",
    marginBottom: 4,
  },
  userDate: {
    fontSize: 12,
    color: "#9CA3AF",
  },
  roleBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  adminBadge: {
    backgroundColor: "#FEF3C7",
  },
  doctorBadge: {
    backgroundColor: "#EDE9FE",
  },
  patientBadge: {
    backgroundColor: "#D1FAE5",
  },
  actionsContainer: {
    padding: 20,
    paddingBottom: 40,
  },
  actionButton: {
    backgroundColor: "#3B82F6",
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    alignItems: "center",
  },
  actionButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "500",
  },
});
