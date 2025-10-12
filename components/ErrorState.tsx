import { StyleSheet, View } from "react-native";
import { Surface, Text, useTheme } from "react-native-paper";

type Props = { error?: string };

export function ErrorState({ error }: Props) {
  const theme = useTheme();
  
  return (
    <View style={styles.container}>
      <Surface style={styles.surface} elevation={0}>
        <Text style={styles.emoji}>⚠️</Text>
        <Text variant="titleMedium" style={[styles.title, { color: theme.colors.error }]}>
          Something Went Wrong
        </Text>
        <Text variant="bodyMedium" style={styles.message}>
          {error ?? "Please try again in a moment."}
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


