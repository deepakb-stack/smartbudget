import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Alert,
  FlatList,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

/* ---------- TYPES ---------- */
type TransactionType = "Income" | "Expense";

type Transaction = {
  id: string;
  title: string;
  amount: string;
  type: TransactionType;
  category: string;
  date: string;
};

/* ---------- CONSTANTS ---------- */
const incomeCategories = ["Bonus", "Salary", "Tips"];
const expenseCategories = [
  "Bills",
  "Education",
  "Entertainment",
  "Food",
  "Health",
  "Shopping",
  "Travel",
];

const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const months = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const daysInMonth = (m: number, y: number) => new Date(y, m + 1, 0).getDate();

const formatDate = (d: number, m: number, y: number) =>
  `${String(d).padStart(2, "0")}-${String(m + 1).padStart(2, "0")}-${y}`;

export default function App() {
  const today = new Date();

  const [activeTab, setActiveTab] = useState("Transaction");
  const [screen, setScreen] = useState<"list" | "add">("list");

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [month, setMonth] = useState(today.getMonth());
  const [year, setYear] = useState(today.getFullYear());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const [darkMode, setDarkMode] = useState(false);
  const [currency, setCurrency] = useState("₹");

  const [form, setForm] = useState<Transaction>({
    id: "",
    title: "",
    amount: "",
    type: "Expense",
    category: "",
    date: "",
  });

  /* ---------- THEME ---------- */
  const theme = {
    bg: darkMode ? "#121212" : "#FFF",
    text: darkMode ? "#FFF" : "#000",
    border: darkMode ? "#333" : "#DDD",
    muted: darkMode ? "#AAA" : "#777",
  };

  /* ---------- SAVE ---------- */
  const saveTransaction = () => {
    if (!form.title || !form.amount || !form.category || !form.date) return;

    if (editingId) {
      setTransactions((prev) =>
        prev.map((t) => (t.id === editingId ? form : t)),
      );
    } else {
      setTransactions((prev) => [
        ...prev,
        { ...form, id: Date.now().toString() },
      ]);
    }

    setForm({
      id: "",
      title: "",
      amount: "",
      type: "Expense",
      category: "",
      date: "",
    });
    setEditingId(null);
    setScreen("list");
  };

  /* ---------- ADD / EDIT ---------- */
  if (screen === "add") {
    const categories =
      form.type === "Income" ? incomeCategories : expenseCategories;

    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]}>
        <View style={[styles.headerBar, { borderColor: theme.border }]}>
          <TouchableOpacity onPress={() => setScreen("list")}>
            <Ionicons name="arrow-back" size={26} color={theme.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: theme.text }]}>
            {editingId ? "Edit" : "Add"} Transaction
          </Text>
        </View>

        <TextInput
          placeholder="Title"
          placeholderTextColor={theme.muted}
          style={[
            styles.input,
            { color: theme.text, borderColor: theme.border },
          ]}
          value={form.title}
          onChangeText={(v) => setForm({ ...form, title: v })}
        />

        <TextInput
          placeholder="Amount"
          keyboardType="decimal-pad"
          placeholderTextColor={theme.muted}
          style={[
            styles.input,
            { color: theme.text, borderColor: theme.border },
          ]}
          value={form.amount}
          onChangeText={(v) =>
            /^\d*\.?\d*$/.test(v) && setForm({ ...form, amount: v })
          }
        />

        <TextInput
          placeholder="Date (DD-MM-YYYY)"
          placeholderTextColor={theme.muted}
          style={[
            styles.input,
            { color: theme.text, borderColor: theme.border },
          ]}
          value={form.date}
          onChangeText={(v) => setForm({ ...form, date: v })}
        />

        <View style={styles.row}>
          {(["Expense", "Income"] as TransactionType[]).map((t) => (
            <TouchableOpacity
              key={t}
              style={[
                styles.typeBtn,
                { borderColor: theme.border },
                form.type === t && { backgroundColor: theme.border },
              ]}
              onPress={() => setForm({ ...form, type: t, category: "" })}
            >
              <Text style={{ color: theme.text }}>{t}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.categoryWrap}>
          {categories.map((c) => (
            <TouchableOpacity
              key={c}
              style={[
                styles.categoryBtn,
                { borderColor: theme.border },
                form.category === c && { backgroundColor: theme.border },
              ]}
              onPress={() => setForm({ ...form, category: c })}
            >
              <Text style={{ color: theme.text }}>{c}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={styles.saveBtn} onPress={saveTransaction}>
          <Text style={{ color: "#FFF" }}>Save</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  /* ---------- CALENDAR LOGIC ---------- */
  const firstDay = new Date(year, month, 1).getDay();
  const totalDays = daysInMonth(month, year);
  const filtered = selectedDate
    ? transactions.filter((t) => t.date === selectedDate)
    : [];

  /* ---------- MAIN ---------- */
  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]}>
      <View style={[styles.headerBar, { borderColor: theme.border }]}>
        <Text style={[styles.headerTitle, { color: theme.text }]}>
          {activeTab}
        </Text>
      </View>

      <View style={styles.content}>
        {activeTab === "Transaction" && (
          <>
            <FlatList
              data={transactions}
              keyExtractor={(i) => i.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onLongPress={() =>
                    Alert.alert("Options", "", [
                      {
                        text: "Edit",
                        onPress: () => {
                          setForm(item);
                          setEditingId(item.id);
                          setScreen("add");
                        },
                      },
                      {
                        text: "Delete",
                        style: "destructive",
                        onPress: () =>
                          setTransactions((p) =>
                            p.filter((t) => t.id !== item.id),
                          ),
                      },
                      { text: "Cancel" },
                    ])
                  }
                >
                  <View style={[styles.item, { borderColor: theme.border }]}>
                    <Text style={{ color: theme.text }}>{item.title}</Text>
                    <Text
                      style={{
                        fontWeight: "600",
                        color: item.type === "Income" ? "#2ECC71" : "#E74C3C",
                      }}
                    >
                      {item.type === "Income" ? "+" : "-"}
                      {currency}
                      {item.amount}
                    </Text>
                  </View>
                </TouchableOpacity>
              )}
            />

            <TouchableOpacity
              style={styles.fab}
              onPress={() => setScreen("add")}
            >
              <Ionicons name="add" size={28} color="#FFF" />
            </TouchableOpacity>
          </>
        )}

        {activeTab === "Calendar" && (
          <>
            <View style={styles.monthBar}>
              <TouchableOpacity onPress={() => setMonth(month - 1)}>
                <Ionicons name="chevron-back" size={22} color={theme.text} />
              </TouchableOpacity>
              <Text style={{ color: theme.text }}>
                {months[month]} {year}
              </Text>
              <TouchableOpacity onPress={() => setMonth(month + 1)}>
                <Ionicons name="chevron-forward" size={22} color={theme.text} />
              </TouchableOpacity>
            </View>

            <View style={styles.calendar}>
              {days.map((d) => (
                <Text
                  key={d}
                  style={{
                    width: "14.28%",
                    textAlign: "center",
                    color: theme.text,
                  }}
                >
                  {d}
                </Text>
              ))}

              {Array(firstDay)
                .fill(null)
                .map((_, i) => (
                  <View key={i} style={styles.dateCell} />
                ))}

              {Array(totalDays)
                .fill(null)
                .map((_, i) => {
                  const d = formatDate(i + 1, month, year);
                  return (
                    <TouchableOpacity
                      key={i}
                      style={[
                        styles.dateCell,
                        selectedDate === d && { backgroundColor: theme.border },
                      ]}
                      onPress={() => setSelectedDate(d)}
                    >
                      <Text style={{ color: theme.text }}>{i + 1}</Text>
                    </TouchableOpacity>
                  );
                })}
            </View>

            <FlatList
              data={filtered}
              keyExtractor={(i) => i.id}
              ListEmptyComponent={
                <Text style={[styles.empty, { color: theme.muted }]}>
                  {selectedDate ? "No transactions" : "Select a date"}
                </Text>
              }
              renderItem={({ item }) => (
                <View style={[styles.item, { borderColor: theme.border }]}>
                  <Text style={{ color: theme.text }}>{item.title}</Text>
                  <Text
                    style={{
                      fontWeight: "600",
                      color: item.type === "Income" ? "#2ECC71" : "#E74C3C",
                    }}
                  >
                    {currency}
                    {item.amount}
                  </Text>
                </View>
              )}
            />
          </>
        )}

        {activeTab === "Settings" && (
          <View>
            <View style={[styles.settingRow, { borderColor: theme.border }]}>
              <Text style={{ color: theme.text }}>Dark Mode</Text>
              <Switch value={darkMode} onValueChange={setDarkMode} />
            </View>

            <Text style={{ color: theme.text, marginTop: 20 }}>Currency</Text>
            <View style={styles.row}>
              {["₹", "$", "€"].map((c) => (
                <TouchableOpacity
                  key={c}
                  style={[
                    styles.typeBtn,
                    { borderColor: theme.border },
                    currency === c && { backgroundColor: theme.border },
                  ]}
                  onPress={() => setCurrency(c)}
                >
                  <Text style={{ color: theme.text }}>{c}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}
      </View>

      {/* BOTTOM NAV */}
      <View style={[styles.bottomBar, { borderColor: theme.border }]}>
        {[
          ["list-outline", "Transaction"],
          ["calendar-outline", "Calendar"],
          ["settings-outline", "Settings"],
        ].map(([icon, label]) => (
          <TouchableOpacity key={label} onPress={() => setActiveTab(label)}>
            <Ionicons
              name={icon as any}
              size={26}
              color={activeTab === label ? theme.text : theme.muted}
            />
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}

/* ---------- STYLES ---------- */
const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { flex: 1, padding: 12 },
  headerBar: { padding: 14, borderBottomWidth: 0.5 },
  headerTitle: { fontSize: 20, fontWeight: "700" },

  input: { borderWidth: 1, margin: 12, padding: 12, borderRadius: 8 },
  row: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginVertical: 10,
  },
  typeBtn: {
    borderWidth: 1,
    padding: 12,
    borderRadius: 8,
    width: "30%",
    alignItems: "center",
  },
  categoryWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
  },
  categoryBtn: { borderWidth: 1, padding: 10, borderRadius: 20, margin: 5 },
  saveBtn: {
    backgroundColor: "#000",
    margin: 20,
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
  },

  item: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 14,
    borderBottomWidth: 0.5,
  },

  fab: {
    position: "absolute",
    right: 20,
    bottom: 90,
    backgroundColor: "#000",
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
  },

  monthBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 10,
  },
  calendar: { flexDirection: "row", flexWrap: "wrap" },
  dateCell: {
    width: "14.28%",
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },

  empty: { textAlign: "center", marginTop: 30 },
  settingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 14,
    borderBottomWidth: 0.5,
  },
  bottomBar: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingVertical: 12,
    borderTopWidth: 0.5,
  },
});
