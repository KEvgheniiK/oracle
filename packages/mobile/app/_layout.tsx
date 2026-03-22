import { Tabs } from "expo-router";
import { StyleSheet } from "react-native";

export default function RootLayout(): JSX.Element {
  return (
    <Tabs
      screenOptions={{
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: "#00D4FF",
        tabBarInactiveTintColor: "#4a5568",
        headerStyle: styles.header,
        headerTintColor: "#00D4FF",
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: "Dashboard", headerTitle: "ORACLE" }}
      />
      <Tabs.Screen
        name="events"
        options={{ title: "Events", headerTitle: "EVENTS" }}
      />
      <Tabs.Screen
        name="accuracy"
        options={{ title: "Accuracy", headerTitle: "ACCURACY" }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: "#050810",
    borderTopColor: "#0a1020",
    borderTopWidth: 1,
  },
  header: {
    backgroundColor: "#050810",
  },
});
