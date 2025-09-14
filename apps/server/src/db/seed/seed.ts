import { auth } from '@/lib/auth';
import type { User } from 'better-auth';
import { config } from 'dotenv';
import { reset } from 'drizzle-seed';
import { db } from '../index';
import { user } from '../schema/auth';
import { timer } from '../schema/timer';
import { weddingEvent, weddingParticipant } from '../schema/wedding-event';

config({ path: '/apps/server/.env' });

async function seedWeddingData() {
  console.log('🌱 Début du seeding...');
  console.log('🔗 Connexion à la base de données...', process.env.DATABASE_URL);

  const adminId = 'admin-user-id';
  const coordId = 'coord-user-id';
  const coordWeddingPlannerId = 'coord-weeding-planner-id';
  const weddingId = 'wedding-event-neka-tony-2025';

  // 1. Créer les utilisateurs
  const usersToCreate: User[] = [
    {
      id: adminId,
      name: 'Mathieu',
      email: 'admin@neka-tony.com',
      emailVerified: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: coordId,
      name: 'Tony & Neka',
      email: 'les-maries@neka-tony.com',
      emailVerified: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: coordWeddingPlannerId,
      name: 'Weeding Planner',
      email: 'wedding@neka-tony.com',
      emailVerified: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  console.log('⏳ Création des utilisateurs...');
  await Promise.all(
    usersToCreate.map(async (userToCreate) => {
      try {
        const res = await auth.api.signUpEmail({
          body: {
            email: userToCreate.email,
            password: process.env.SEED_USER_PASSWORD || 'Password123*',
            name: userToCreate.name,
          },
        });

        if (res.user) {
          console.log(`✅ Utilisateur créé: ${res.user.email}`);
        }
        return res;
      } catch (error) {
        console.error(
          `❌ Erreur lors de la création de l'utilisateur ${userToCreate.email}:`,
          error,
        );
        throw error;
      }
    }),
  );

  const createdUsers = await db
    .select({
      id: user.id,
    })
    .from(user)
    .orderBy(user.email);

  // 2. Créer l'événement de mariage
  console.log("⏳ Création de l'événement de mariage...");
  const weddingEvents = await db
    .insert(weddingEvent)
    .values({
      id: weddingId,
      name: 'Mariage Tony et Neka',
      description: 'Célébration du mariage de Tony et Neka',
      eventDate: new Date('2025-10-25'),
      location: 'Recife',
      ownerId: createdUsers[0]?.id,
      createdAt: new Date(),
      updatedAt: new Date(),
    })
    .returning();

  console.log('✅ Événement de mariage créé:', weddingEvents[0]?.name);

  // 3. Créer les participants au mariage
  console.log('⏳ Ajout des participants...');
  const participants = await db
    .insert(weddingParticipant)
    .values([
      {
        id: `participant-${adminId}`,
        weddingEventId: weddingId,
        userId: createdUsers[0]?.id,
        role: 'OWNER',
        joinedAt: new Date(),
      },
      {
        id: `participant-${coordId}`,
        weddingEventId: weddingId,
        userId: createdUsers[1]?.id,
        role: 'COORDINATOR',
        joinedAt: new Date(),
      },
      {
        id: `participant-${coordWeddingPlannerId}`,
        weddingEventId: weddingId,
        userId: createdUsers[2]?.id,
        role: 'COORDINATOR',
        joinedAt: new Date(),
      },
    ])
    .returning();

  console.log('✅ Participants ajoutés:', participants.length);

  type TimerData = {
    name: string;
    description: string;
    time: string; // Format HH:mm
    duration: number; // en minutes
    sound: string;
    image: string;
  };
  // 4. Créer les 5 timers à partir de 17h, toutes les heures
  const timerData: TimerData[] = [
    {
      name: 'Atterrissage des mariés',
      description: 'Arrivée spectaculaire des mariés',
      time: '16:30',
      duration: 10,
      sound: '/assets/sounds/1-casa-de-cha-audio-atterrissage-tony.mp3', // 1-casa-de-cha-audio-atterrissage-tony.mp3
      image: '/assets/images/ceremony.jpg',
    },
    {
      name: 'Photos avec tout le monde',
      description: 'Session photos avec tous les invités',
      time: '16:50',
      duration: 10,
      sound: '/assets/sounds/2-casa-de-cha-audio-photos-neka.mp3', // 2-casa-de-cha-audio-photos-neka.mp3
      image: '/assets/images/ceremony.jpg',
    },
    {
      name: 'Discours des témoins',
      description: 'Discours témoins fête Quentin + Vic + Sebin + Lisa',
      time: '17:45',
      duration: 15,
      sound: '/assets/sounds/3-casa-de-cha-audio-discours-tony.mp3', // 3-casa-de-cha-audio-discours-tony.mp3
      image: '/assets/images/ceremony.jpg',
    },
    {
      name: 'Ouverture du bal',
      description:
        'Ouverture du bal des mariés: Ce rêve bleu / Fly me to the moon',
      time: '18:00',
      duration: 15,
      sound: '/assets/sounds/4-casa-de-cha-audio-ouverture-neka.mp3', // 4-casa-de-cha-audio-ouverture-neka.mp3
      image: '/assets/images/ceremony.jpg',
    },
    {
      name: 'Lancer du bouquet',
      description: 'Lancer du bouquet de la mariée',
      time: '19:50',
      duration: 5,
      sound: '/assets/sounds/5-casa-de-cha-audio-bouquet-tony.mp3', // 5-casa-de-cha-audio-bouquet-tony.mp3
      image: '/assets/images/ceremony.jpg',
    },
    {
      name: 'Lancer de cachaça',
      description: 'Lancer du carton de la bouteille de Cachaça',
      time: '20:00',
      duration: 5,
      sound: '/assets/sound/6-casa-de-cha-audio-cachaca-neka.mp3', // 6-casa-de-cha-audio-cachaca-neka.mp3
      image: '/assets/images/ceremony.jpg',
    },
    {
      name: 'Trou normand',
      description:
        'Shot - Trou normand mariés + témoins avec chanson paillarde',
      time: '20:55',
      duration: 5,
      sound: '/assets/sound/7-casa-de-cha-audio-trou-normand-neka.mp3', // 7-casa-de-cha-audio-trou-normand-neka.mp3
      image: '/assets/images/ceremony.jpg',
    },
    {
      name: 'Gâteau de mariage',
      description: 'Bolo //Gâteau des mariés',
      time: '22:00',
      duration: 15,
      sound: '/assets/sound/8-casa-de-cha-audio-gateau-tony.mp3', // 8-casa-de-cha-audio-gateau-tony.mp3
      image: '/assets/images/ceremony.jpg',
    },
  ];

  console.log('⏳ Création des timers...');
  const timers = await db
    .insert(timer)
    .values(
      timerData.map((timerInfo, index) => ({
        id: `timer-${index + 1}-tony-neka`,
        weddingEventId: weddingId,
        name: timerInfo.name,
        description: timerInfo.description,
        scheduledStartTime: new Date(`2025-10-25T${timerInfo.time}:00.000Z`),
        durationMinutes: timerInfo.duration,
        triggerType: 'AUDIO' as const,
        status: 'PENDING' as const,
        soundFileUrl: timerInfo.sound,
        imageFileUrl: timerInfo.image,
        orderIndex: index + 1,
        createdById: createdUsers[0]?.id,
        lastModifiedById: createdUsers[0]?.id,
        createdAt: new Date(),
        updatedAt: new Date(),
      })),
    )
    .returning();

  console.log('✅ Timers créés:', timers.length);

  console.log('🎉 Seeding terminé avec succès!');

  // Afficher un résumé
  console.log('\n📋 Résumé du seeding:');
  console.log(`- Mariage: ${weddingEvents[0]?.name}`);
  console.log(`- Date: ${weddingEvents[0]?.eventDate}`);
  console.log('- Propriétaire: Tony et Neka');
  console.log(`- Nombre de timers: ${timers.length}`);
  console.log('\n⏰ Planning des timers:');
  timers.forEach((timer, index) => {
    const startTime = new Date(timer.scheduledStartTime).toUTCString();
    console.log(
      `${index + 1}. ${startTime} - ${timer.name} (${timer.durationMinutes}min)`,
    );
  });
}

// Fonction principale de seeding
async function main() {
  try {
    await reset(db, { user, weddingParticipant, timer, weddingEvent });
    console.log('✅ Reset de la bas de données avant le seed terminé !');
    await seedWeddingData();
  } catch (error) {
    console.error('❌ Erreur lors du seeding:', error);
    process.exit(1);
  }
}

// Exécuter le seed si ce fichier est lancé directement
if (require.main === module) {
  main();
}

export { seedWeddingData };
