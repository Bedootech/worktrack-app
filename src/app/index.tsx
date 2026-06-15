import { useState, useEffect } from "react";
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, SafeAreaView,
} from "react-native";

const INITIAL_EMPLOYEES = [
  {
    id: 1, name: "Heiko", role: "Frontend Entwicklerin",
    joinDate: "2023-03-15", avatar: "AM", color: "#6C63FF",
    streak: 12, xp: 3450, level: 7, badges: ["early_bird", "overtime_hero", "perfect_week"],
    monthlyHours: [168, 172, 165, 180, 171, 168, 175, 169, 182, 170, 168, 176],
    todayStart: "08:02", todayEnd: null,
    tasks: ["React Dashboard UI", "API Integration", "Code Review"],
    orders: ["Ticket #1042 – Login-Bug fix", "Ticket #1089 – Responsive Tabelle"],
  },
  {
    id: 2, name: "Schneider", role: "Backend Entwickler",
    joinDate: "2022-07-01", avatar: "BS", color: "#FF6584",
    streak: 5, xp: 5120, level: 10, badges: ["code_master", "night_owl", "perfect_week"],
    monthlyHours: [160, 168, 172, 165, 170, 168, 162, 175, 168, 172, 180, 168],
    todayStart: "07:45", todayEnd: "16:30",
    tasks: ["REST API Optimierung", "Datenbank Migration", "Security Audit"],
    orders: ["Ticket #2001 – DB Indexierung", "Ticket #2045 – OAuth 2.0"],
  },
  {
    id: 3, name: "Schöllermann", role: "UX Designerin",
    joinDate: "2024-01-10", avatar: "CW", color: "#43D9AD",
    streak: 28, xp: 2100, level: 5, badges: ["streak_queen", "early_bird"],
    monthlyHours: [152, 160, 168, 155, 162, 170, 158, 168, 160, 165, 168, 162],
    todayStart: "09:00", todayEnd: null,
    tasks: ["Wireframes Q3", "Usability Test", "Design System"],
    orders: ["Figma Prototyp – Onboarding", "Icon Set – v2"],
  },
  {
    id: 4, name: "phillips", role: "DevOps Engineer",
    joinDate: "2021-11-20", avatar: "DK", color: "#FFB74D",
    streak: 3, xp: 7800, level: 14, badges: ["code_master", "overtime_hero", "night_owl", "perfect_week"],
    monthlyHours: [176, 180, 168, 172, 185, 168, 176, 172, 168, 176, 168, 172],
    todayStart: "06:30", todayEnd: "15:15",
    tasks: ["CI/CD Pipeline", "Kubernetes Cluster", "Monitoring Setup"],
    orders: ["Ticket #3011 – Deploy prod", "Ticket #3055 – Alert Rules"],
  },
];

const BADGE_META = {
  early_bird:    { icon: "🌅", label: "Frühaufsteher", desc: "5x vor 8 Uhr eingestempelt" },
  overtime_hero: { icon: "⚡", label: "Überstunden-Held", desc: "10+ Std an einem Tag" },
  perfect_week:  { icon: "✨", label: "Perfekte Woche", desc: "5/5 Tage ≥ 8 Stunden" },
  code_master:   { icon: "💻", label: "Code Master", desc: "Level 10 erreicht" },
  night_owl:     { icon: "🦉", label: "Nachteule", desc: "5x nach 19 Uhr ausgestempelt" },
  streak_queen:  { icon: "👑", label: "Streak-Queen", desc: "20+ Tage in Folge" },
};

const MONTHS = ["Jan","Feb","Mär","Apr","Mai","Jun","Jul","Aug","Sep","Okt","Nov","Dez"];
const TARGET_HOURS = 168;

function timeToMinutes(t) {
  if (!t) return null;
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}
function calcDuration(start, end) {
  if (!start || !end) return null;
  const s = timeToMinutes(start), e = timeToMinutes(end);
  return e > s ? (e - s) / 60 : null;
}
function getLevelColor(level) {
  if (level >= 12) return "#FFD700";
  if (level >= 8)  return "#C0C0C0";
  return "#CD7F32";
}
function xpForNextLevel(level) { return level * 500; }

export default function WorkTrackApp() {
  const [employees, setEmployees] = useState(INITIAL_EMPLOYEES);
  const [view, setView] = useState("dashboard");
  const [selected, setSelected] = useState(null);
  const [now, setNow] = useState(new Date());
  const [addForm, setAddForm] = useState({ name: "", role: "", joinDate: "", startTime: "" });
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  function showNotif(msg) {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  }

  function clockOut(id) {
    const t = now.getHours().toString().padStart(2, "0") + ":" + now.getMinutes().toString().padStart(2, "0");
    setEmployees(prev => prev.map(e => {
      if (e.id !== id) return e;
      const hours = calcDuration(e.todayStart, t);
      const gainedXP = Math.round((hours || 0) * 50);
      showNotif(`${e.name} ausgestempelt! +${gainedXP} XP verdient 🎉`);
      return { ...e, todayEnd: t, xp: e.xp + gainedXP };
    }));
  }

  function addEmployee() {
    if (!addForm.name || !addForm.role || !addForm.joinDate) return;
    const initials = addForm.name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);
    const colors = ["#6C63FF", "#FF6584", "#43D9AD", "#FFB74D", "#F472B6", "#34D399"];
    const newEmp = {
      id: Date.now(), name: addForm.name, role: addForm.role,
      joinDate: addForm.joinDate, avatar: initials,
      color: colors[employees.length % colors.length],
      streak: 0, xp: 0, level: 1, badges: [],
      monthlyHours: Array(12).fill(0),
      todayStart: addForm.startTime || null, todayEnd: null,
      tasks: [], orders: [],
    };
    setEmployees(prev => [...prev, newEmp]);
    setAddForm({ name: "", role: "", joinDate: "", startTime: "" });
    setView("dashboard");
    showNotif(`${newEmp.name} wurde hinzugefügt! 🎊`);
  }

  const currentTime = now.getHours().toString().padStart(2, "0") + ":" + now.getMinutes().toString().padStart(2, "0");

  return (
    <SafeAreaView style={styles.app}>
      {notification && (
        <View style={styles.notif}>
          <Text style={styles.notifText}>{notification}</Text>
        </View>
      )}

      <View style={styles.topBar}>
        <Text style={styles.logoIcon}>⏱</Text>
        <View style={{ flex: 1 }}>
          <Text style={styles.logoTitle}>WorkTrack</Text>
          <Text style={styles.logoSub}>BEdOTech</Text>
        </View>
        <View style={styles.clockBox}>
          <Text style={styles.clockTime}>{currentTime}</Text>
        </View>
      </View>

      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tabBtn, view === "dashboard" && styles.tabBtnActive]}
          onPress={() => { setView("dashboard"); setSelected(null); }}
        >
          <Text style={[styles.tabText, view === "dashboard" && styles.tabTextActive]}>📊