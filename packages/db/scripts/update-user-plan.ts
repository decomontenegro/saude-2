/**
 * Script para atualizar o plano de um usuário
 * Uso: npx tsx scripts/update-user-plan.ts <email> <plan>
 * Planos: free, premium, family
 */

import { PrismaClient } from '@prisma/client';
import { config } from 'dotenv';
import { resolve } from 'path';

// Carregar variáveis de ambiente da raiz do projeto
config({ path: resolve(__dirname, '../../../.env') });

const prisma = new PrismaClient();

async function updateUserPlan(email: string, plan: 'free' | 'premium' | 'family') {
  try {
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      console.error(`❌ Usuário com email ${email} não encontrado`);
      process.exit(1);
    }

    const updatedUser = await prisma.user.update({
      where: { email },
      data: {
        plan,
        subscriptionStatus: plan === 'free' ? null : 'active',
        subscriptionExpiresAt: plan === 'free' ? null : new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 ano
      },
    });

    console.log(`✅ Plano atualizado com sucesso!`);
    console.log(`   Email: ${updatedUser.email}`);
    console.log(`   Nome: ${updatedUser.name}`);
    console.log(`   Plano: ${updatedUser.plan}`);
    console.log(`   Status: ${updatedUser.subscriptionStatus || 'free'}`);
  } catch (error) {
    console.error('❌ Erro ao atualizar plano:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Ler argumentos da linha de comando
const email = process.argv[2];
const plan = process.argv[3] as 'free' | 'premium' | 'family';

if (!email || !plan) {
  console.error('❌ Uso: npx tsx scripts/update-user-plan.ts <email> <plan>');
  console.error('   Planos disponíveis: free, premium, family');
  process.exit(1);
}

if (!['free', 'premium', 'family'].includes(plan)) {
  console.error('❌ Plano inválido. Use: free, premium ou family');
  process.exit(1);
}

updateUserPlan(email, plan);

