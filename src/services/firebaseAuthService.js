import {sendPasswordResetEmail} from 'firebase/auth'
import { auth } from '../firebase/firebaseConfig' 
import * as Linking from "expo-linking"

export async function sendResetEmail(email) {
    try {
        const redirectUrl = Linking.createURL('recuperacao-senha')

        console.log("Enviando e-mail com link de redirecionamento", redirectUrl)

        await sendPasswordResetEmail(auth, email, {
            url: redirectUrl,
            handleCodeInApp: true
        })

        return
    } catch (error) {
        let errorMessage = "Ocorreu um erro desconhecido ao enviar o e-mail"

        throw new Error(errorMessage)
    }
}
