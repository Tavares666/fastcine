import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

export interface MovieSession {
  id: string;
  date: string; // formato: YYYY-MM-DD
  time: string; // formato: HH:MM
  available_seats: number;
}

interface SessionPickerProps {
  sessions: MovieSession[];
  onSessionsChange: (sessions: MovieSession[]) => void;
}

export default function SessionPicker({ sessions, onSessionsChange }: SessionPickerProps) {
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string>('');

  // Gerar próximos 30 dias
  const generateDates = () => {
    const dates = [];
    const today = new Date();
    for (let i = 0; i < 30; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      dates.push(date.toISOString().split('T')[0]);
    }
    return dates;
  };

  // Horários disponíveis para cinema
  const availableTimes = [
    '10:00', '11:00', '12:00', '13:00', '14:00', '15:00',
    '16:00', '17:00', '18:00', '19:00', '20:00', '21:00',
    '22:00', '23:00'
  ];

  const formatDate = (dateString: string) => {
    const date = new Date(dateString + 'T00:00:00');
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'short',
      weekday: 'short'
    });
  };

  const formatTime = (timeString: string) => {
    return timeString;
  };

  const addSession = () => {
    if (!selectedDate || !selectedTime) {
      Alert.alert('Atenção', 'Selecione data e horário');
      return;
    }

    // Verificar se sessão já existe
    const exists = sessions.some(
      s => s.date === selectedDate && s.time === selectedTime
    );

    if (exists) {
      Alert.alert('Atenção', 'Esta sessão já foi adicionada');
      return;
    }

    const newSession: MovieSession = {
      id: Date.now().toString(),
      date: selectedDate,
      time: selectedTime,
      available_seats: 50 // Padrão: 50 assentos
    };

    onSessionsChange([...sessions, newSession]);
    setSelectedDate('');
    setSelectedTime('');
    setModalVisible(false);
    Alert.alert('Sucesso', 'Sessão adicionada!');
  };

  const removeSession = (sessionId: string) => {
    Alert.alert(
      'Remover Sessão',
      'Tem certeza que deseja remover esta sessão?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Remover',
          style: 'destructive',
          onPress: () => {
            onSessionsChange(sessions.filter(s => s.id !== sessionId));
          }
        }
      ]
    );
  };

  const groupSessionsByDate = () => {
    const grouped: { [key: string]: MovieSession[] } = {};
    sessions.forEach(session => {
      if (!grouped[session.date]) {
        grouped[session.date] = [];
      }
      grouped[session.date].push(session);
    });
    return grouped;
  };

  const groupedSessions = groupSessionsByDate();
  const dates = generateDates();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Sessões do Filme</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setModalVisible(true)}
        >
          <Ionicons name="add-circle" size={24} color="#4CAF50" />
          <Text style={styles.addButtonText}>Adicionar Sessão</Text>
        </TouchableOpacity>
      </View>

      {sessions.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="calendar-outline" size={48} color="#999" />
          <Text style={styles.emptyText}>Nenhuma sessão agendada</Text>
          <Text style={styles.emptySubtext}>
            Adicione datas e horários para exibição do filme
          </Text>
        </View>
      ) : (
        <ScrollView style={styles.sessionsList} showsVerticalScrollIndicator={false}>
          {Object.keys(groupedSessions)
            .sort()
            .map(date => (
              <View key={date} style={styles.dateGroup}>
                <View style={styles.dateHeader}>
                  <Ionicons name="calendar" size={18} color="#FF6B35" />
                  <Text style={styles.dateText}>
                    {formatDate(date)} - {date.split('-').reverse().join('/')}
                  </Text>
                </View>
                <View style={styles.timesContainer}>
                  {groupedSessions[date]
                    .sort((a, b) => a.time.localeCompare(b.time))
                    .map(session => (
                      <View key={session.id} style={styles.timeChip}>
                        <View style={styles.timeChipContent}>
                          <Ionicons name="time-outline" size={16} color="#2196F3" />
                          <Text style={styles.timeText}>{session.time}</Text>
                          <Text style={styles.seatsText}>
                            ({session.available_seats} lugares)
                          </Text>
                        </View>
                        <TouchableOpacity
                          onPress={() => removeSession(session.id)}
                          style={styles.removeButton}
                        >
                          <Ionicons name="close-circle" size={20} color="#F44336" />
                        </TouchableOpacity>
                      </View>
                    ))}
                </View>
              </View>
            ))}
        </ScrollView>
      )}

      {/* Modal para adicionar sessão */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Nova Sessão</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={28} color="#666" />
              </TouchableOpacity>
            </View>

            <Text style={styles.sectionLabel}>📅 Selecione a Data</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.dateScroll}
            >
              {dates.map(date => (
                <TouchableOpacity
                  key={date}
                  style={[
                    styles.dateOption,
                    selectedDate === date && styles.dateOptionSelected
                  ]}
                  onPress={() => setSelectedDate(date)}
                >
                  <Text
                    style={[
                      styles.dateOptionText,
                      selectedDate === date && styles.dateOptionTextSelected
                    ]}
                  >
                    {formatDate(date)}
                  </Text>
                  <Text
                    style={[
                      styles.dateOptionSubtext,
                      selectedDate === date && styles.dateOptionTextSelected
                    ]}
                  >
                    {date.split('-').reverse().join('/')}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={styles.sectionLabel}>🕐 Selecione o Horário</Text>
            <ScrollView style={styles.timeScroll} showsVerticalScrollIndicator={false}>
              <View style={styles.timeGrid}>
                {availableTimes.map(time => (
                  <TouchableOpacity
                    key={time}
                    style={[
                      styles.timeOption,
                      selectedTime === time && styles.timeOptionSelected
                    ]}
                    onPress={() => setSelectedTime(time)}
                  >
                    <Ionicons
                      name="time-outline"
                      size={18}
                      color={selectedTime === time ? '#FFFFFF' : '#2196F3'}
                    />
                    <Text
                      style={[
                        styles.timeOptionText,
                        selectedTime === time && styles.timeOptionTextSelected
                      ]}
                    >
                      {time}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => {
                  setSelectedDate('');
                  setSelectedTime('');
                  setModalVisible(false);
                }}
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.confirmButton,
                  (!selectedDate || !selectedTime) && styles.confirmButtonDisabled
                ]}
                onPress={addSession}
                disabled={!selectedDate || !selectedTime}
              >
                <Ionicons name="checkmark-circle" size={20} color="#FFFFFF" />
                <Text style={styles.confirmButtonText}>Adicionar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  headerTitle: {
    fontSize: 16,
    color: '#333',
    fontWeight: 'bold',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  addButtonText: {
    color: '#4CAF50',
    fontSize: 13,
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 40,
    backgroundColor: '#F9F9F9',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderStyle: 'dashed',
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '600',
    marginTop: 15,
  },
  emptySubtext: {
    fontSize: 13,
    color: '#999',
    marginTop: 5,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  sessionsList: {
    maxHeight: 300,
  },
  dateGroup: {
    marginBottom: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 15,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  dateHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  dateText: {
    fontSize: 15,
    color: '#333',
    fontWeight: 'bold',
  },
  timesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  timeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E3F2FD',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#2196F3',
  },
  timeChipContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  timeText: {
    fontSize: 14,
    color: '#2196F3',
    fontWeight: '600',
  },
  seatsText: {
    fontSize: 11,
    color: '#666',
  },
  removeButton: {
    marginLeft: 8,
  },
  
  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    paddingTop: 20,
    paddingBottom: 30,
    paddingHorizontal: 20,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 25,
  },
  modalTitle: {
    fontSize: 22,
    color: '#333',
    fontWeight: 'bold',
  },
  sectionLabel: {
    fontSize: 15,
    color: '#333',
    fontWeight: 'bold',
    marginBottom: 12,
    marginTop: 10,
  },
  dateScroll: {
    marginBottom: 20,
  },
  dateOption: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F5F5F5',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginRight: 10,
    minWidth: 100,
    borderWidth: 2,
    borderColor: '#E0E0E0',
  },
  dateOptionSelected: {
    backgroundColor: '#FF6B35',
    borderColor: '#FF6B35',
  },
  dateOptionText: {
    fontSize: 13,
    color: '#666',
    fontWeight: '600',
    marginBottom: 4,
  },
  dateOptionTextSelected: {
    color: '#FFFFFF',
  },
  dateOptionSubtext: {
    fontSize: 11,
    color: '#999',
  },
  timeScroll: {
    maxHeight: 250,
    marginBottom: 20,
  },
  timeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  timeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F5F5F5',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    minWidth: 90,
    gap: 6,
    borderWidth: 2,
    borderColor: '#E0E0E0',
  },
  timeOptionSelected: {
    backgroundColor: '#2196F3',
    borderColor: '#2196F3',
  },
  timeOptionText: {
    fontSize: 14,
    color: '#2196F3',
    fontWeight: '600',
  },
  timeOptionTextSelected: {
    color: '#FFFFFF',
  },
  modalFooter: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 10,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 15,
    fontWeight: 'bold',
  },
  confirmButton: {
    flex: 1,
    backgroundColor: '#4CAF50',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  confirmButtonDisabled: {
    backgroundColor: '#CCCCCC',
    opacity: 0.6,
  },
  confirmButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
});

