/**
 * Script para listar todos os usuários
 * Uso: npx tsx scripts/list-users.ts
 */

import { PrismaClient } from '@prisma/client';
import { config } from 'dotenv';
import { resolve } from 'path';

// Carregar variáveis de ambiente da raiz do projeto
config({ path: resolve(__dirname, '../../../.env') });

const prisma = new PrismaClient();

async function listUsers() {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        plan: true,
        subscriptionStatus: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    if (users.length === 0) {
      console.log('❌ Nenhum usuário encontrado');
      return;
    }

    console.log(`\n📋 Usuários encontrados (${users.length}):\n`);
    users.forEach((user, index) => {
      console.log(`${index + 1}. ${user.name || 'Sem nome'}`);
      console.log(`   Email: ${user.email}`);
      console.log(`   Plano: ${user.plan}`);
      console.log(`   Status: ${user.subscriptionStatus || 'free'}`);
      console.log(`   Criado em: ${user.createdAt.toLocaleDateString('pt-BR')}`);
      console.log('');
    });
  } catch (error) {
    console.error('❌ Erro ao listar usuários:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

listUsers();

