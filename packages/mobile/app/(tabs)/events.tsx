import { View, Text, StyleSheet } from "react-native";

export default function EventsScreen(): JSX.Element {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>EVENTS</Text>
      <Text style={styles.placeholder}>
        Fight cards will appear here after ORC-002 (database) and ORC-013 (mobile scaffold) are complete.
      </Text>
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
    fontSize: 24,
    fontWeight: "bold",
    color: "#00D4FF",
    letterSpacing: 4,
    marginBottom: 16,
  },
  placeholder: {
    fontSize: 12,
    color: "#4a5568",
    textAlign: "center",
  },
});
