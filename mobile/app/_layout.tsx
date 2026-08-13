import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { initializeStorage } from "../lib/storage";

export default function Layout() {
  useEffect(() => { void initializeStorage(); }, []);
  return <><StatusBar style="light" hidden /><Stack screenOptions={{ headerShown: false, animation: "fade", contentStyle: { backgroundColor: "#050b16" } }} /></>;
}
