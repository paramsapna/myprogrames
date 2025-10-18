import { useEffect, useRef, useState } from 'react';
import { Modal, View, Text, Image, TouchableOpacity, StyleSheet, ActivityIndicator, Platform } from 'react-native';
import { Video, ResizeMode } from 'expo-av';
import Constants from 'expo-constants';

const API_BASE = (Constants.expoConfig?.extra as any)?.API_BASE || 'http://10.0.2.2:8000';

interface Ad {
  id: number;
  title: string;
  media_url: string;
  media_type: 'image' | 'video';
  duration_seconds: 5 | 10;
  allow_skip: boolean;
}

export default function App() {
  const [loading, setLoading] = useState(true);
  const [ad, setAd] = useState<Ad | null>(null);
  const [showAd, setShowAd] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState<number>(0);
  const videoRef = useRef<Video>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/ads/active`);
        const data = await res.json();
        if (data?.ad) {
          setAd(data.ad);
          setSecondsLeft(data.ad.duration_seconds);
          setShowAd(true);
        }
      } catch (e) {
        console.warn('Failed to load ad', e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  useEffect(() => {
    if (!showAd) return;
    if (secondsLeft <= 0) return;
    const t = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [showAd, secondsLeft]);

  const closeAd = async (completed: boolean) => {
    try {
      if (ad) {
        await fetch(`${API_BASE}/api/ads/impressions`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ad_id: ad.id, completed }),
        });
      }
    } catch {}
    setShowAd(false);
  };

  if (loading) {
    return (
      <View style={styles.center}> 
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <Modal visible={showAd} animationType="fade" transparent={false}>
        <View style={styles.container}>
          {ad && ad.media_type === 'image' && (
            <Image source={{ uri: API_BASE + ad.media_url }} style={styles.media} resizeMode="cover" />
          )}
          {ad && ad.media_type === 'video' && (
            <Video
              ref={videoRef}
              style={styles.media}
              source={{ uri: API_BASE + ad.media_url }}
              resizeMode={ResizeMode.COVER}
              shouldPlay
              isLooping={false}
              onPlaybackStatusUpdate={(status) => {
                // close when reaches end if timer already completed
                if ('didJustFinish' in status && status.didJustFinish) {
                  closeAd(true);
                }
              }}
            />
          )}

          <View style={styles.overlay}>
            <View style={styles.badge}><Text style={styles.badgeText}>{secondsLeft}s</Text></View>
            {ad?.allow_skip && (
              <TouchableOpacity style={styles.skipBtn} onPress={() => closeAd(false)}>
                <Text style={styles.skipText}>Skip</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </Modal>

      {/* Main app content */}
      <View style={styles.center}>
        <Text style={{ fontSize: 22, fontWeight: '600' }}>Main App Screen</Text>
        <Text style={{ color: '#666', marginTop: 8 }}>Your app content goes here.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  media: { flex: 1, width: '100%', height: '100%' },
  overlay: { position: 'absolute', top: 40, left: 0, right: 0, flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 16 },
  badge: { backgroundColor: 'rgba(0,0,0,0.6)', borderRadius: 16, paddingHorizontal: 10, paddingVertical: 6 },
  badgeText: { color: '#fff', fontWeight: '600' },
  skipBtn: { backgroundColor: 'rgba(0,0,0,0.6)', borderRadius: 16, paddingHorizontal: 12, paddingVertical: 6 },
  skipText: { color: '#fff', fontWeight: '600' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' }
});
