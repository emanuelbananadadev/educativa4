import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  Alert,
  TouchableOpacity,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
} from 'react-native';

import * as Linking from "expo-linking"
import { auth } from '../firebase/firebaseConfig';
import {sendResetEmail} from "../services/firebaseAuthService"
import {confirmPasswordReset} from "firebase/auth"

import { LinearGradient } from 'expo-linear-gradient';

import Input from '../components/Input';
import Button from '../components/Button';
import Mascot from '../components/Mascot';
import { COLORS, FONTS } from '../constants/theme';
import { isValidEmail } from '../utils/validators';

const RecuperacaoSenhaScreen = ({ navigation }) => {
  const [email, setEmail] = useState('');

  const [newPassword, setNewPassword] = useState('')
  const [oobCode, setOobCode] = useState(null)
  const [error, setError] = useState(null)
  const [sucessMessage, setSucessMessage] = useState(null)
  const [loading, setLoading] = useState(false);

  useEffect(()=>{
    const getInitialUrl = async ()=>{
      const url = await Linking.getInitialURL()
      handleUrl(url)
    }

    const subscription = Linking.addEventListener("url", (event)=>{
      handleUrl(event.url)
    })

    getInitialUrl()

    return () => subscription.remove()

  },[])

  const handleUrl = (url) => {
    if(url) {
      const {queryParams} = Linking.parse(url)
      if(queryParams?.oobCode) setOobCode(queryParams.oobCode)
    }
  }

  const handleRecovery = async () => {
    // Verificação 1: Campo vazio
    if (!email) {
      Alert.alert('Atenção', 'Por favor, digite seu e-mail.');
      return;
    }

    // Verificação 2: Validação do e-mail
    if (!isValidEmail(email)) {
      Alert.alert('E-mail Inválido', 'Por favor, insira um formato de e-mail válido.');
      return;
    }

    setLoading(true);

    try {
      await sendResetEmail(email)
      Alert.alert(
        "Linnk enviado!",
        "Verifique sua caixa de entrada e spam. O link de recuperação foi enviado"
      )
    } catch (error) {
      Alert.alert("Erro", error.message || "Ocorreu um erro desconhecido")
    } finally {
      setLoading(false)
    }
    
    // Simular envio do link de recuperação
    // setTimeout(() => {
    //   setLoading(false);
    //   Alert.alert(
    //     'Link Enviado!', 
    //     'Verifique sua caixa de entrada e spam. O link de recuperação foi enviado para seu e-mail.',
    //     [
    //       { text: 'OK', onPress: () => navigation.navigate('Login') }
    //     ]
    //   );
    //   console.log('Link de recuperação enviado para:', email);
    // }, 2000);
  };

  const handleResetPassword = async () => {
    if(!newPassword) return Alert.alert("Digite a nova senha")
    if(!oobCode) return Alert.alert("Código de redefinição inválido")

    setLoading(true)

    try {
      await confirmPasswordReset(auth, oobCode, newPassword)
      Alert.alert("Senha redefinida!", "Agora você já pode logar", [
        {text: "OK", onPress: ()=> navigation.navigate("Login")}
      ])
      setNewPassword("")
      setOobCode(null)
    } catch (error) {
      console.log(error)
      Alert.alert("Erro", "Não foi possível redefinir a senha")
    } finally {
      setLoading(false)
    }
  }

  return (
    <LinearGradient colors={COLORS.secondaryGradient} style={styles.gradient}>
      <SafeAreaView style={styles.container}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          <ScrollView
            contentContainerStyle={styles.scrollViewContent}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.header}>
              <Mascot width={128} height={128} />
              <Text style={styles.title}>Recuperar Senha</Text>
              <Text style={styles.subtitle}>
                Não se preocupe! Vamos te ajudar a voltar 🔑
              </Text>
            </View>

            {!oobCode ? (
              <View style={styles.form}>
                <Input
                  placeholder="📧 Digite seu e-mail"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
                
                <Button
                  title="Enviar Link de Recuperação"
                  onPress={handleRecovery}
                  loading={loading}
                />
              </View>
            ): (
              <View style={styles.form}>
                <Input
                  placeholder="🔒 Digite a nova senha"
                  value={newPassword}
                  onChangeText={setNewPassword}
                  secureTextEntry
                />
                <Button
                  title={loading ? "Redefinindo..." : "Redefinir senha"}
                  onPress={handleResetPassword}
                  loading={loading}
                />
              </View>
            )}


            <View style={styles.footer}>
              <Text style={styles.footerText}>Lembrou da senha? </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                <Text style={[styles.footerText, styles.link]}>Fazer login</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  container: { flex: 1 },
  scrollViewContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  header: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    marginBottom: 40,
  },
  form: { 
    width: '100%', 
    maxWidth: 320,
    marginBottom: 20,
  },
  footer: {
    flexDirection: 'row',
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    ...FONTS.h1,
    color: COLORS.white,
    textAlign: 'center',
    marginTop: 16,
  },
  subtitle: {
    ...FONTS.body,
    color: COLORS.white,
    opacity: 0.9,
    textAlign: 'center',
    marginTop: 8,
    fontSize: 16,
  },
  link: {
    ...FONTS.body,
    fontWeight: '700',
    color: COLORS.primary,
    textAlign: 'center',
    paddingVertical: 8,
  },
  footerText: { 
    ...FONTS.body, 
    color: COLORS.white 
  },
});


export default RecuperacaoSenhaScreen;