import { View, Text, StyleSheet } from "react-native";

export default function DashboardScreen(): JSX.Element {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>ORACLE</Text>
      <Text style={styles.subtitle}>Sports Prediction Engine</Text>
      <Text style={styles.status}>Phase 1: Data pipeline in progress</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#050810",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  title: {
    fontSize: 36,
    fontWeight: "bold",
    color: "#00D4FF",
    letterSpacing: 6,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: "#E8A020",
    letterSpacing: 2,
    marginBottom: 32,
  },
  status: {
    fontSize: 12,
    color: "#4a5568",
  },
});
