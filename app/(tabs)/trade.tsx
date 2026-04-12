import { ScrollView, Text, View } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";

export default function TradeScreen() {
  const colors = useColors();

  return (
    <ScreenContainer className="p-6">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="flex-1 items-center justify-center gap-4">
          <Text className="text-2xl font-bold text-foreground">Handel (Kommer snart)</Text>
          <Text className="text-base text-muted text-center">
            Denne funktion er under udvikling. Kom tilbage senere!
          </Text>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
