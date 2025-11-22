import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  FlatList,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Button, Card } from '@health-med/ui';
import { theme } from '@health-med/ui';
import { trpc } from '../../lib/trpc';
import { useNavigation } from '@react-navigation/native';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  intent?: any;
  needsConfirmation?: boolean;
}

const WELCOME_MESSAGE: Message = {
  id: 'welcome',
  role: 'assistant',
  content: 'Olá! 👋 Sou seu assistente para gerenciar medicamentos.\n\nPosso te ajudar a:\n\n• Adicionar medicamentos conversando naturalmente\n• Responder dúvidas sobre seus remédios\n• Organizar horários\n• Dar dicas de como tomar\n\nComo posso ajudar você hoje?',
  timestamp: new Date(),
};

export function AIAssistantScreen() {
  const navigation = useNavigation();
  const [messages, setMessages] = useState<Message[]>([WELCOME_MESSAGE]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  const chatMutation = trpc.assistant.chat.useMutation({
    onSuccess: (response) => {
      const assistantMessage: Message = {
        id: Date.now().toString(),
        role: 'assistant',
        content: response.message,
        timestamp: new Date(),
        intent: response.intent,
        needsConfirmation: response.needsConfirmation,
      };

      setMessages((prev) => [...prev, assistantMessage]);
      setIsTyping(false);

      // Scroll to bottom
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    },
    onError: (error) => {
      setIsTyping(false);
      Alert.alert('Erro', error.message || 'Não foi possível processar sua mensagem');
    },
  });

  const confirmMutation = trpc.assistant.confirmMedication.useMutation({
    onSuccess: () => {
      Alert.alert(
        'Sucesso!',
        'Medicamento adicionado ao seu planner',
        [
          {
            text: 'Ver Planner',
            onPress: () => navigation.goBack(),
          },
          {
            text: 'Adicionar Outro',
            style: 'cancel',
          },
        ]
      );
    },
    onError: (error) => {
      Alert.alert('Erro', error.message || 'Não foi possível adicionar o medicamento');
    },
  });

  const handleSend = () => {
    if (!inputText.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: inputText.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText('');
    setIsTyping(true);

    // Build conversation history for context
    const history = messages
      .filter(m => m.id !== 'welcome')
      .map(m => ({
        role: m.role,
        content: m.content,
      }));

    chatMutation.mutate({
      message: userMessage.content,
      conversationId: undefined, // TODO: implement conversation persistence
    });

    // Scroll to bottom
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  const handleConfirmMedication = (intent: any) => {
    confirmMutation.mutate({
      name: intent.name,
      dosage: intent.dosage,
      times: intent.times,
      frequency: intent.frequency,
      duration: intent.duration,
      durationValue: intent.durationValue,
      administrationRoute: intent.administrationRoute,
      specialInstructions: intent.specialInstructions,
    });
  };

  const renderMessage = ({ item }: { item: Message }) => {
    const isUser = item.role === 'user';

    return (
      <View style={[styles.messageContainer, isUser && styles.messageContainerUser]}>
        <View style={[styles.messageBubble, isUser ? styles.userBubble : styles.assistantBubble]}>
          <Text style={[styles.messageText, isUser && styles.userText]}>{item.content}</Text>
          {item.needsConfirmation && item.intent && (
            <View style={styles.confirmationActions}>
              <Button
                variant="outline"
                size="small"
                onPress={() => {
                  const confirmMessage: Message = {
                    id: Date.now().toString(),
                    role: 'user',
                    content: 'Sim, confirmo',
                    timestamp: new Date(),
                  };
                  setMessages((prev) => [...prev, confirmMessage]);
                  handleConfirmMedication(item.intent);
                }}
                style={styles.confirmButton}
              >
                ✓ Confirmar
              </Button>
              <Button
                variant="outline"
                size="small"
                onPress={() => {
                  const cancelMessage: Message = {
                    id: Date.now().toString(),
                    role: 'user',
                    content: 'Não, cancelar',
                    timestamp: new Date(),
                  };
                  setMessages((prev) => [...prev, cancelMessage]);
                }}
                style={styles.cancelButton}
              >
                ✕ Cancelar
              </Button>
            </View>
          )}
        </View>
        <Text style={styles.timestamp}>
          {item.timestamp.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
        </Text>
      </View>
    );
  };

  const renderQuickActions = () => (
    <View style={styles.quickActions}>
      <TouchableOpacity
        style={styles.quickActionButton}
        onPress={() => setInputText('Preciso adicionar um medicamento')}
      >
        <Text style={styles.quickActionText}>💊 Adicionar medicamento</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.quickActionButton}
        onPress={() => setInputText('Como tomo meu remédio?')}
      >
        <Text style={styles.quickActionText}>❓ Como tomar</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.quickActionButton}
        onPress={() => setInputText('Me ajuda a organizar meus horários')}
      >
        <Text style={styles.quickActionText}>⏰ Organizar horários</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={styles.backButton}>← Voltar</Text>
          </TouchableOpacity>
          <View style={styles.headerInfo}>
            <Text style={styles.headerTitle}>Assistente IA</Text>
            <Text style={styles.headerSubtitle}>Sempre pronto para ajudar</Text>
          </View>
        </View>

        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.messagesList}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
          ListFooterComponent={
            isTyping ? (
              <View style={styles.typingIndicator}>
                <ActivityIndicator size="small" color={theme.colors.primary} />
                <Text style={styles.typingText}>Assistente está digitando...</Text>
              </View>
            ) : null
          }
        />

        {messages.length <= 1 && renderQuickActions()}

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Digite sua mensagem..."
            placeholderTextColor={theme.colors.textSecondary}
            value={inputText}
            onChangeText={setInputText}
            multiline
            maxLength={500}
            onSubmitEditing={handleSend}
            blurOnSubmit={false}
          />
          <TouchableOpacity
            style={[styles.sendButton, !inputText.trim() && styles.sendButtonDisabled]}
            onPress={handleSend}
            disabled={!inputText.trim() || chatMutation.isPending}
          >
            <Text style={styles.sendButtonText}>➤</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  keyboardView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.md,
    backgroundColor: theme.colors.primary,
    borderBottomLeftRadius: theme.borderRadius.lg,
    borderBottomRightRadius: theme.borderRadius.lg,
  },
  backButton: {
    fontSize: 16,
    color: theme.colors.textInverted,
    marginRight: theme.spacing.md,
  },
  headerInfo: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.textInverted,
  },
  headerSubtitle: {
    fontSize: 12,
    color: theme.colors.textInverted,
    opacity: 0.8,
  },
  messagesList: {
    padding: theme.spacing.md,
    paddingBottom: theme.spacing.xl,
  },
  messageContainer: {
    marginBottom: theme.spacing.md,
    alignItems: 'flex-start',
  },
  messageContainerUser: {
    alignItems: 'flex-end',
  },
  messageBubble: {
    maxWidth: '80%',
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
  },
  assistantBubble: {
    backgroundColor: theme.colors.primaryLight,
    borderBottomLeftRadius: 4,
  },
  userBubble: {
    backgroundColor: theme.colors.primary,
    borderBottomRightRadius: 4,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 22,
    color: theme.colors.text,
  },
  userText: {
    color: theme.colors.textInverted,
  },
  timestamp: {
    fontSize: 11,
    color: theme.colors.textSecondary,
    marginTop: 4,
    marginHorizontal: theme.spacing.sm,
  },
  typingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.md,
  },
  typingText: {
    marginLeft: theme.spacing.sm,
    fontSize: 14,
    color: theme.colors.textSecondary,
    fontStyle: 'italic',
  },
  confirmationActions: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    marginTop: theme.spacing.md,
  },
  confirmButton: {
    flex: 1,
  },
  cancelButton: {
    flex: 1,
  },
  quickActions: {
    padding: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  quickActionButton: {
    padding: theme.spacing.md,
    backgroundColor: theme.colors.primaryLight,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.primary,
  },
  quickActionText: {
    fontSize: 14,
    color: theme.colors.primary,
    fontWeight: '600',
  },
  inputContainer: {
    flexDirection: 'row',
    padding: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    alignItems: 'flex-end',
  },
  input: {
    flex: 1,
    minHeight: 40,
    maxHeight: 100,
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.md,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    fontSize: 15,
    color: theme.colors.text,
    marginRight: theme.spacing.sm,
  },
  sendButton: {
    width: 40,
    height: 40,
    backgroundColor: theme.colors.primary,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: theme.colors.border,
  },
  sendButtonText: {
    fontSize: 20,
    color: theme.colors.textInverted,
    fontWeight: '600',
  },
});
