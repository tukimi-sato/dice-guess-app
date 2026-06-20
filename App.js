import { useRef, useState } from "react";
import {
  Animated,
  Easing,
  Modal,
  Pressable,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  View
} from "react-native";

const diceFaces = ["?", "1", "2", "3", "4", "5", "6"];
const choices = [1, 2, 3, 4, 5, 6];

export default function App() {
  const [selectedNumber, setSelectedNumber] = useState(null);
  const [rolledNumber, setRolledNumber] = useState(null);
  const [rollingNumber, setRollingNumber] = useState(null);
  const [message, setMessage] = useState("出る目を予想してください");
  const [history, setHistory] = useState([]);
  const [isRolling, setIsRolling] = useState(false);
  const [resultSummary, setResultSummary] = useState(null);
  const rollAnimation = useRef(new Animated.Value(0)).current;
  const faceTimerRef = useRef(null);

  const rollDice = () => {
    if (isRolling || resultSummary) {
      return;
    }

    if (!selectedNumber) {
      setMessage("まずは数字を選んでください");
      return;
    }

    const nextRoll = Math.floor(Math.random() * 6) + 1;
    const hit = nextRoll === selectedNumber;
    const round = {
      guess: selectedNumber,
      roll: nextRoll,
      hit
    };

    setIsRolling(true);
    setMessage("サイコロが転がっています...");
    setRollingNumber(Math.floor(Math.random() * 6) + 1);
    rollAnimation.setValue(0);

    if (faceTimerRef.current) {
      clearInterval(faceTimerRef.current);
    }

    faceTimerRef.current = setInterval(() => {
      setRollingNumber(Math.floor(Math.random() * 6) + 1);
    }, 90);

    Animated.timing(rollAnimation, {
      toValue: 1,
      duration: 950,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true
    }).start(({ finished }) => {
      if (faceTimerRef.current) {
        clearInterval(faceTimerRef.current);
        faceTimerRef.current = null;
      }

      if (!finished) {
        return;
      }

      setIsRolling(false);
      setRollingNumber(null);
      setRolledNumber(nextRoll);
      setMessage(hit ? "的中！いい読みです" : "残念、もう一回！");

      setHistory((currentHistory) => {
        const nextHistory = [round, ...currentHistory].slice(0, 5);

        if (nextHistory.length === 5) {
          const wins = nextHistory.filter((item) => item.hit).length;
          setTimeout(() => {
            setResultSummary({
              wins,
              total: nextHistory.length,
              rate: Math.round((wins / nextHistory.length) * 100)
            });
          }, 350);
        }

        return nextHistory;
      });
    });
  };

  const resetGame = () => {
    setSelectedNumber(null);
    setRolledNumber(null);
    setMessage("出る目を予想してください");
    setHistory([]);
    setIsRolling(false);
    setRollingNumber(null);
    setResultSummary(null);
    if (faceTimerRef.current) {
      clearInterval(faceTimerRef.current);
      faceTimerRef.current = null;
    }
    rollAnimation.stopAnimation();
    rollAnimation.setValue(0);
  };

  const displayNumber = isRolling ? rollingNumber : rolledNumber;
  const diceTranslateX = rollAnimation.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: [-76, 42, -24, 18, 0]
  });
  const diceTranslateY = rollAnimation.interpolate({
    inputRange: [0, 0.2, 0.45, 0.7, 1],
    outputRange: [18, -18, 12, -8, 0]
  });
  const diceRotate = rollAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "720deg"]
  });
  const diceScale = rollAnimation.interpolate({
    inputRange: [0, 0.25, 0.55, 1],
    outputRange: [1, 1.08, 0.94, 1]
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8FAFC" />
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Dice Guess</Text>
          <Text style={styles.subtitle}>サイコロの出る目を当てよう</Text>
        </View>

        <View style={styles.diceStage}>
          <Animated.View
            style={[
              styles.diceBox,
              isRolling && {
                transform: [
                  { translateX: diceTranslateX },
                  { translateY: diceTranslateY },
                  { rotate: diceRotate },
                  { scale: diceScale }
                ]
              }
            ]}
          >
            <Text style={styles.dice}>{diceFaces[displayNumber ?? 0]}</Text>
          </Animated.View>
          <Text style={styles.message}>{message}</Text>
          <Text style={styles.roundCount}>{Math.min(history.length + (isRolling ? 1 : 0), 5)} / 5 投</Text>
        </View>

        <Text style={styles.sectionLabel}>予想する数字</Text>
        <View style={styles.choiceGrid}>
          {choices.map((number) => {
            const isSelected = selectedNumber === number;
            return (
              <Pressable
                key={number}
                onPress={() => {
                  if (!isRolling && !resultSummary) {
                    setSelectedNumber(number);
                  }
                }}
                style={({ pressed }) => [
                  styles.choiceButton,
                  isSelected && styles.choiceButtonSelected,
                  pressed && styles.pressed
                ]}
              >
                <Text
                  style={[
                    styles.choiceText,
                    isSelected && styles.choiceTextSelected
                  ]}
                >
                  {number}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.actions}>
          <Pressable
            onPress={rollDice}
            style={({ pressed }) => [
              styles.primaryButton,
              (isRolling || resultSummary) && styles.disabledButton,
              pressed && styles.pressed
            ]}
          >
            <Text style={styles.primaryButtonText}>
              {isRolling ? "転がり中..." : "サイコロを振る"}
            </Text>
          </Pressable>
          <Pressable
            onPress={resetGame}
            style={({ pressed }) => [
              styles.secondaryButton,
              pressed && styles.pressed
            ]}
          >
            <Text style={styles.secondaryButtonText}>リセット</Text>
          </Pressable>
        </View>

        <View style={styles.historyPanel}>
          <Text style={styles.sectionLabel}>最近の結果</Text>
          {history.length === 0 ? (
            <Text style={styles.emptyHistory}>まだ結果はありません</Text>
          ) : (
            history.map((round, index) => (
              <View key={`${round.guess}-${round.roll}-${index}`} style={styles.historyRow}>
                <Text style={styles.historyText}>予想 {round.guess}</Text>
                <Text style={styles.historyText}>結果 {round.roll}</Text>
                <Text
                  style={[
                    styles.historyBadge,
                    round.hit ? styles.hitBadge : styles.missBadge
                  ]}
                >
                  {round.hit ? "的中" : "はずれ"}
                </Text>
              </View>
            ))
          )}
        </View>
      </View>

      <Modal
        transparent
        animationType="fade"
        visible={Boolean(resultSummary)}
        onRequestClose={resetGame}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.resultModal}>
            <Text style={styles.resultTitle}>ゲーム終了</Text>
            <Text style={styles.resultLead}>5回のチャレンジ結果</Text>
            <View style={styles.resultRow}>
              <Text style={styles.resultLabel}>的中数</Text>
              <Text style={styles.resultValue}>
                {resultSummary?.wins ?? 0} / {resultSummary?.total ?? 5}
              </Text>
            </View>
            <View style={styles.resultRow}>
              <Text style={styles.resultLabel}>的中率</Text>
              <Text style={styles.resultValue}>{resultSummary?.rate ?? 0}%</Text>
            </View>
            <Pressable
              onPress={resetGame}
              style={({ pressed }) => [
                styles.modalButton,
                pressed && styles.pressed
              ]}
            >
              <Text style={styles.modalButtonText}>もう一度遊ぶ</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F8FAFC"
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingVertical: 18
  },
  header: {
    marginBottom: 18
  },
  title: {
    color: "#0F172A",
    fontSize: 34,
    fontWeight: "800"
  },
  subtitle: {
    color: "#475569",
    fontSize: 16,
    marginTop: 4
  },
  diceStage: {
    alignItems: "center",
    backgroundColor: "#111827",
    borderRadius: 8,
    minHeight: 222,
    justifyContent: "center",
    marginBottom: 22
  },
  diceBox: {
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderColor: "#E2E8F0",
    borderRadius: 8,
    borderWidth: 2,
    height: 104,
    justifyContent: "center",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.22,
    shadowRadius: 14,
    width: 104
  },
  dice: {
    color: "#111827",
    fontSize: 72,
    fontWeight: "900",
    lineHeight: 82
  },
  message: {
    color: "#F8FAFC",
    fontSize: 17,
    fontWeight: "700",
    marginTop: 8
  },
  roundCount: {
    color: "#CBD5E1",
    fontSize: 13,
    fontWeight: "700",
    marginTop: 8
  },
  sectionLabel: {
    color: "#1E293B",
    fontSize: 15,
    fontWeight: "800",
    marginBottom: 10
  },
  choiceGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 18
  },
  choiceButton: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderColor: "#CBD5E1",
    borderRadius: 8,
    borderWidth: 1,
    height: 58,
    justifyContent: "center",
    width: "30.8%"
  },
  choiceButtonSelected: {
    backgroundColor: "#0F766E",
    borderColor: "#0F766E"
  },
  choiceText: {
    color: "#0F172A",
    fontSize: 24,
    fontWeight: "800"
  },
  choiceTextSelected: {
    color: "#FFFFFF"
  },
  actions: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 20
  },
  primaryButton: {
    alignItems: "center",
    backgroundColor: "#DC2626",
    borderRadius: 8,
    flex: 1,
    justifyContent: "center",
    minHeight: 52,
    paddingHorizontal: 16
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800"
  },
  disabledButton: {
    backgroundColor: "#94A3B8"
  },
  secondaryButton: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderColor: "#CBD5E1",
    borderRadius: 8,
    borderWidth: 1,
    justifyContent: "center",
    minHeight: 52,
    paddingHorizontal: 16
  },
  secondaryButtonText: {
    color: "#334155",
    fontSize: 16,
    fontWeight: "800"
  },
  historyPanel: {
    flex: 1
  },
  emptyHistory: {
    color: "#64748B",
    fontSize: 14
  },
  historyRow: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderColor: "#E2E8F0",
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
    paddingHorizontal: 12,
    paddingVertical: 10
  },
  historyText: {
    color: "#334155",
    fontSize: 14,
    fontWeight: "700"
  },
  historyBadge: {
    borderRadius: 8,
    fontSize: 12,
    fontWeight: "800",
    overflow: "hidden",
    paddingHorizontal: 10,
    paddingVertical: 4
  },
  hitBadge: {
    backgroundColor: "#CCFBF1",
    color: "#0F766E"
  },
  missBadge: {
    backgroundColor: "#FEE2E2",
    color: "#B91C1C"
  },
  modalOverlay: {
    alignItems: "center",
    backgroundColor: "rgba(15, 23, 42, 0.62)",
    flex: 1,
    justifyContent: "center",
    padding: 24
  },
  resultModal: {
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    padding: 22,
    width: "100%"
  },
  resultTitle: {
    color: "#0F172A",
    fontSize: 26,
    fontWeight: "900",
    textAlign: "center"
  },
  resultLead: {
    color: "#475569",
    fontSize: 15,
    fontWeight: "700",
    marginBottom: 18,
    marginTop: 6,
    textAlign: "center"
  },
  resultRow: {
    alignItems: "center",
    borderColor: "#E2E8F0",
    borderTopWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 14
  },
  resultLabel: {
    color: "#334155",
    fontSize: 16,
    fontWeight: "800"
  },
  resultValue: {
    color: "#0F766E",
    fontSize: 22,
    fontWeight: "900"
  },
  modalButton: {
    alignItems: "center",
    backgroundColor: "#DC2626",
    borderRadius: 8,
    justifyContent: "center",
    marginTop: 14,
    minHeight: 52,
    paddingHorizontal: 16
  },
  modalButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800"
  },
  pressed: {
    opacity: 0.78
  }
});
