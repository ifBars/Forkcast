import { StyleSheet, View } from "react-native";
import { Surface, Text } from "react-native-paper";

type Props = { message?: string };

export function EmptyState({ message }: Props) {
  return (
    <View style={styles.container}>
      <Surface style={styles.surface} elevation={0}>
        <Text style={styles.emoji}>🔍</Text>
        <Text variant="titleMedium" style={styles.title}>
          No Results Found
        </Text>
        <Text variant="bodyMedium" style={styles.message}>
          {message ?? "Try expanding your distance or changing your cuisine preferences."}
        </Text>
      </Surface>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  surface: {
    padding: 32,
    borderRadius: 16,
    alignItems: "center",
    maxWidth: 400,
  },
  emoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  title: {
    fontWeight: "bold",
    marginBottom: 8,
  },
  message: {
    textAlign: "center",
    opacity: 0.7,
  },
});


