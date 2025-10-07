import { db } from '@/db';
import { subscriptions, user } from '@/db/schema';

async function main() {
    // First, fetch existing user IDs to ensure valid foreign key references
    const existingUsers = await db.select({ id: user.id }).from(user);
    
    if (existingUsers.length === 0) {
        console.error('❌ No users found in database. Please seed users first.');
        return;
    }

    console.log(`Found ${existingUsers.length} existing users`);

    const now = new Date();
    
    // Helper function to get random user ID
    const getRandomUserId = () => {
        const randomIndex = Math.floor(Math.random() * existingUsers.length);
        return existingUsers[randomIndex].id;
    };

    // Helper function to get random amount between min and max
    const getRandomAmount = (min: number, max: number) => {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    };

    // Helper function to get date in past (months ago)
    const getDateMonthsAgo = (months: number) => {
        const date = new Date();
        date.setMonth(date.getMonth() - months);
        return date;
    };

    // Helper function to get date in future (months from now)
    const getDateMonthsFromNow = (months: number) => {
        const date = new Date();
        date.setMonth(date.getMonth() + months);
        return date;
    };

    const sampleSubscriptions = [
        // 4 Active subscriptions (expires in future)
        {
            userId: getRandomUserId(),
            status: 'active',
            startedAt: getDateMonthsAgo(3),
            expiresAt: getDateMonthsFromNow(9),
            paymentMethod: 'payme',
            amount: 150000,
            createdAt: getDateMonthsAgo(3),
            updatedAt: now,
        },
        {
            userId: getRandomUserId(),
            status: 'active',
            startedAt: getDateMonthsAgo(1),
            expiresAt: getDateMonthsFromNow(11),
            paymentMethod: 'payme',
            amount: 180000,
            createdAt: getDateMonthsAgo(1),
            updatedAt: now,
        },
        {
            userId: getRandomUserId(),
            status: 'active',
            startedAt: getDateMonthsAgo(6),
            expiresAt: getDateMonthsFromNow(6),
            paymentMethod: 'payme',
            amount: 120000,
            createdAt: getDateMonthsAgo(6),
            updatedAt: now,
        },
        {
            userId: getRandomUserId(),
            status: 'active',
            startedAt: getDateMonthsAgo(2),
            expiresAt: getDateMonthsFromNow(4),
            paymentMethod: 'payme',
            amount: 200000,
            createdAt: getDateMonthsAgo(2),
            updatedAt: now,
        },
        // 3 Expired subscriptions (expired in past)
        {
            userId: getRandomUserId(),
            status: 'expired',
            startedAt: getDateMonthsAgo(18),
            expiresAt: getDateMonthsAgo(6),
            paymentMethod: 'payme',
            amount: 100000,
            createdAt: getDateMonthsAgo(18),
            updatedAt: getDateMonthsAgo(6),
        },
        {
            userId: getRandomUserId(),
            status: 'expired',
            startedAt: getDateMonthsAgo(15),
            expiresAt: getDateMonthsAgo(3),
            paymentMethod: 'payme',
            amount: 150000,
            createdAt: getDateMonthsAgo(15),
            updatedAt: getDateMonthsAgo(3),
        },
        {
            userId: getRandomUserId(),
            status: 'expired',
            startedAt: getDateMonthsAgo(13),
            expiresAt: getDateMonthsAgo(1),
            paymentMethod: 'payme',
            amount: 90000,
            createdAt: getDateMonthsAgo(13),
            updatedAt: getDateMonthsAgo(1),
        },
        // 2 Cancelled subscriptions
        {
            userId: getRandomUserId(),
            status: 'cancelled',
            startedAt: getDateMonthsAgo(8),
            expiresAt: getDateMonthsAgo(2),
            paymentMethod: 'payme',
            amount: 175000,
            createdAt: getDateMonthsAgo(8),
            updatedAt: getDateMonthsAgo(2),
        },
        {
            userId: getRandomUserId(),
            status: 'cancelled',
            startedAt: getDateMonthsAgo(5),
            expiresAt: getDateMonthsAgo(1),
            paymentMethod: 'payme',
            amount: 130000,
            createdAt: getDateMonthsAgo(5),
            updatedAt: getDateMonthsAgo(1),
        },
        // 1 Subscription expiring tomorrow (for testing check-expiry)
        {
            userId: getRandomUserId(),
            status: 'active',
            startedAt: getDateMonthsAgo(12),
            expiresAt: new Date(now.getTime() + 24 * 60 * 60 * 1000), // Tomorrow
            paymentMethod: 'payme',
            amount: 165000,
            createdAt: getDateMonthsAgo(12),
            updatedAt: now,
        },
    ];

    await db.insert(subscriptions).values(sampleSubscriptions);
    
    console.log('\n✅ Subscriptions seeder completed successfully');
    console.log('\n📊 Summary:');
    console.log('- 4 Active subscriptions (expires in future)');
    console.log('- 3 Expired subscriptions (expired in past)');
    console.log('- 2 Cancelled subscriptions');
    console.log('- 1 Subscription expiring tomorrow (for testing)');
    console.log('\n💰 Amount range: 90,000 - 200,000 UZS');
    console.log('💳 Payment method: payme (all subscriptions)');
}

main().catch((error) => {
    console.error('❌ Seeder failed:', error);
});