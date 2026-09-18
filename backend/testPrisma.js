import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const newUser = await prisma.user.create({
    data: {
      email: 'test' + Math.random() + '@example.com',
    },
  })
  console.log('Created new user:', newUser)

  const allUsers = await prisma.user.findMany()
  console.log('All users:', allUsers)
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })