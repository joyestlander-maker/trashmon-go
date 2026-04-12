import { useState } from "react";
import { ScrollView, Text, View, Pressable, TextInput, Alert } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { ScreenContainer } from "@/components/screen-container";
import { useGame } from "@/lib/game-store";
import { useColors } from "@/hooks/use-colors";
import { cn } from "@/lib/utils";

export default function UGCScreen() {
  const { player, uploadCustomMonster } = useGame();
  const colors = useColors();
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [monsterName, setMonsterName] = useState("");
  const [monsterType, setMonsterType] = useState<"metal" | "sharp" | "toy" | "food" | "paper" | "plastic" | "electronic" | "textile" | "rubber" | "glass" | "residual">("plastic");
  const [description, setDescription] = useState("");
  const [isUploading, setIsUploading] = useState(false);

  const trashTypes = [
    { value: "metal", label: "Metal", emoji: "🔩" },
    { value: "sharp", label: "Skarpe Genstande", emoji: "⚠️" },
    { value: "toy", label: "Legetøj", emoji: "🧸" },
    { value: "food", label: "Madaffald", emoji: "🍌" },
    { value: "paper", label: "Papir", emoji: "📄" },
    { value: "plastic", label: "Plastik", emoji: "♻️" },
    { value: "electronic", label: "Elektronik", emoji: "⚡" },
    { value: "textile", label: "Tekstil", emoji: "🧵" },
    { value: "rubber", label: "Gummi", emoji: "🛞" },
    { value: "glass", label: "Glas", emoji: "💎" },
    { value: "residual", label: "Restaffald", emoji: "🗑️" },
  ];

  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      console.log("ImagePicker result:", result);
      if (!result.canceled && result.assets && result.assets.length > 0) {
        const uri = result.assets[0].uri;
        console.log("Selected image URI:", uri);
        setSelectedImage(uri);
      }
    } catch (error) {
      console.error("Image picker error:", error);
      Alert.alert("Fejl", "Kunne ikke vælge billede");
    }
  };

  const handleUpload = async () => {
    if (!monsterName.trim()) {
      Alert.alert("Fejl", "Giv dit TrashMon et navn!");
      return;
    }
    if (!description.trim()) {
      Alert.alert("Fejl", "Skriv en beskrivelse af dit TrashMon!");
      return;
    }
    if (!selectedImage) {
      Alert.alert("Fejl", "Vælg et billede af dit TrashMon!");
      return;
    }

    setIsUploading(true);
    try {
      await uploadCustomMonster(
        {
          name: monsterName.trim(),
          type: monsterType,
          rarity: "common",
          description: description.trim(),
          imageKey: `ugc-${Date.now()}`,
          xpValue: 25,
        },
        selectedImage
      );

      Alert.alert("Succes! 🎉", "Dit TrashMon er nu en del af spillet!");
      setMonsterName("");
      setDescription("");
      setSelectedImage(null);
      setMonsterType("plastic");
    } catch (error) {
      console.error("Upload error:", error);
      const errorMsg = error instanceof Error ? error.message : "Ukendt fejl";
      Alert.alert("Fejl", `Der skete en fejl: ${errorMsg}`);
    } finally {
      setIsUploading(false);
    }
  };

  if (!player.ugcUnlocked) {
    return (
      <ScreenContainer className="p-6 justify-center">
        <View className="items-center gap-4">
          <Text className="text-5xl">🔒</Text>
          <Text className="text-2xl font-bold text-foreground text-center">Upload låst op!</Text>
          <Text className="text-base text-muted text-center leading-relaxed">
            Saml {player.ugcMilestoneReached === 0 ? "10 stykker skrald" : `${player.ugcMilestoneReached} stykker skrald`} for at låse op for muligheden for at uploade dine egne TrashMons.
          </Text>
          <View className="mt-4 w-full bg-surface rounded-xl p-4">
            <Text className="text-sm text-muted text-center">
              Du har samlet: <Text className="font-bold text-foreground">{player.totalTrashCollected}</Text> stykker skrald
            </Text>
          </View>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 24, paddingVertical: 16 }}>
        <View className="gap-6">
          <View>
            <Text className="text-3xl font-bold text-foreground mb-2">Opret dit TrashMon</Text>
            <Text className="text-sm text-muted">Lav dine egne monstre fra skrald!</Text>
          </View>

          {/* Image Picker */}
          <Pressable
            onPress={pickImage}
            style={({ pressed }) => [
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderWidth: 2,
                borderStyle: "dashed",
                borderRadius: 12,
                padding: 24,
                opacity: pressed ? 0.7 : 1,
              },
            ]}
          >
            <View className="items-center gap-2">
              <Text className="text-5xl">{selectedImage ? "📸" : "🖼️"}</Text>
              <Text className="text-base font-semibold text-foreground">
                {selectedImage ? "Billede valgt" : "Vælg billede"}
              </Text>
              <Text className="text-xs text-muted">Tryk for at vælge eller tage et foto</Text>
            </View>
          </Pressable>

          {/* Name Input */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Navn på dit TrashMon</Text>
            <TextInput
              placeholder="f.eks. Skraldekongen"
              value={monsterName}
              onChangeText={setMonsterName}
              style={{
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderWidth: 1,
                borderRadius: 8,
                padding: 12,
                color: colors.foreground,
                fontSize: 16,
              }}
              placeholderTextColor={colors.muted}
            />
          </View>

          {/* Type Selector */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Skraldetype</Text>
            <View className="flex-row flex-wrap gap-2">
              {trashTypes.map((type) => (
                <Pressable
                  key={type.value}
                  onPress={() => setMonsterType(type.value as any)}
                  style={({ pressed }) => [
                    {
                      backgroundColor: monsterType === type.value ? colors.primary : colors.surface,
                      borderColor: monsterType === type.value ? colors.primary : colors.border,
                      borderWidth: 1,
                      borderRadius: 8,
                      paddingHorizontal: 12,
                      paddingVertical: 8,
                      opacity: pressed ? 0.8 : 1,
                    },
                  ]}
                >
                  <Text className={cn("text-sm font-semibold", monsterType === type.value ? "text-background" : "text-foreground")}>
                    {type.emoji} {type.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Description Input */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Beskrivelse</Text>
            <TextInput
              placeholder="Beskriv dit TrashMon..."
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={4}
              style={{
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderWidth: 1,
                borderRadius: 8,
                padding: 12,
                color: colors.foreground,
                fontSize: 14,
                textAlignVertical: "top",
              }}
              placeholderTextColor={colors.muted}
            />
          </View>

          {/* Upload Button */}
          <Pressable
            onPress={handleUpload}
            disabled={isUploading}
            style={({ pressed }) => [
              {
                backgroundColor: colors.primary,
                borderRadius: 12,
                paddingVertical: 14,
                opacity: pressed || isUploading ? 0.8 : 1,
              },
            ]}
          >
            <Text className="text-center text-base font-bold text-background">
              {isUploading ? "Uploader..." : "Upload TrashMon 🚀"}
            </Text>
          </Pressable>

          <View className="mb-4" />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
