import 'package:flutter/foundation.dart';
import '../models/models.dart';

// Robust offline mock fallback + Firebase state hub
class FirebaseService extends ChangeNotifier {
  UserProfile? _currentProfile;
  final List<Skill> _skills = [];
  final List<Transaction> _transactions = [];
  final List<Chat> _chats = [];
  final Map<String, List<Message>> _messages = {};

  UserProfile? get currentProfile => _currentProfile;
  List<Skill> get skills => List.unmodifiable(_skills);
  List<Transaction> get transactions => List.unmodifiable(_transactions);
  List<Chat> get chats => List.unmodifiable(_chats);

  FirebaseService() {
    _initializeLocalMockData();
  }

  void _initializeLocalMockData() {
    _currentProfile = UserProfile(
      uid: 'forge_user_1',
      name: 'Creative Partner',
      email: 'member@timeforge.com',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=CreativePartner',
      timeBalance: 5.0,
      timeEarned: 0.0,
      bio: 'Enthusiastic Flutter and UI Designer forging custom templates.',
    );

    // Seed mock skills
    _skills.addAll([
      Skill(
        id: 'skill_1',
        title: 'High-Fidelity UI Design in Figma',
        description: 'Master auto-layouts, reactive components, and sleek, high-contrast style guides.',
        hourlyRate: 1.5,
        category: 'Design',
        ownerId: 'forge_user_2',
        ownerName: 'Elena V.',
        ownerAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Elena',
      ),
      Skill(
        id: 'skill_2',
        title: 'Full-Stack React Architecture',
        description: 'Comprehensive tutorials in server states, performance fine-tuning, and robust client models.',
        hourlyRate: 2.0,
        category: 'Development',
        ownerId: 'forge_user_3',
        ownerName: 'Marcus J.',
        ownerAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Marcus',
      ),
      Skill(
        id: 'skill_3',
        title: 'Product Growth Strategy',
        description: 'How to build engaging feedback mechanics and user viral hubs.',
        hourlyRate: 3.0,
        category: 'Strategy',
        ownerId: 'forge_user_4',
        ownerName: 'Sarah L.',
        ownerAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
      ),
    ]);

    // Initial mock chat messages
    _chats.add(Chat(
      id: 'chat_1',
      participants: ['forge_user_1', 'forge_user_2'],
      lastMessage: 'Welcome to the TimeForge Forge! Let\'s collaborate!',
      updatedAt: DateTime.now(),
    ));

    _messages['chat_1'] = [
      Message(
        id: 'msg_1',
        senderId: 'forge_user_2',
        text: 'Welcome to the TimeForge Forge! Let\'s collaborate!',
        createdAt: DateTime.now().subtract(const Duration(minutes: 5)),
      )
    ];
  }

  Future<void> postSkill(String title, String desc, double rate, String category) async {
    final newSkill = Skill(
      id: 'skill_${DateTime.now().millisecondsSinceEpoch}',
      title: title,
      description: desc,
      hourlyRate: rate,
      category: category,
      ownerId: _currentProfile!.uid,
      ownerName: _currentProfile!.name,
      ownerAvatar: _currentProfile!.avatar,
      createdAt: DateTime.now(),
    );

    _skills.add(newSkill);
    notifyListeners();
  }

  Future<bool> createBooking(Skill skill, double amount) async {
    if (_currentProfile!.timeBalance < amount) {
      return false;
    }

    // Deduct
    _currentProfile = UserProfile(
      uid: _currentProfile!.uid,
      name: _currentProfile!.name,
      email: _currentProfile!.email,
      avatar: _currentProfile!.avatar,
      timeBalance: _currentProfile!.timeBalance - amount,
      timeEarned: _currentProfile!.timeEarned,
      bio: _currentProfile!.bio,
    );

    // Create transaction
    final newTx = Transaction(
      id: 'tx_${DateTime.now().millisecondsSinceEpoch}',
      buyerId: _currentProfile!.uid,
      sellerId: skill.ownerId,
      skillId: skill.id,
      skillTitle: skill.title,
      amount: amount,
      status: 'completed', // Direct completed escrow for simplicity
      createdAt: DateTime.now(),
    );

    _transactions.add(newTx);

    // Create a notification chat automatically
    final chatId = 'chat_${DateTime.now().millisecondsSinceEpoch}';
    _chats.add(Chat(
      id: chatId,
      participants: [_currentProfile!.uid, skill.ownerId],
      lastMessage: 'System: Booked ${skill.title} for $amount hours.',
      updatedAt: DateTime.now(),
    ));

    _messages[chatId] = [
      Message(
        id: 'msg_tx',
        senderId: 'SYSTEM',
        text: 'System: Booking confirmed! Forged connection with ${skill.ownerName}.',
        createdAt: DateTime.now(),
      )
    ];

    notifyListeners();
    return true;
  }

  Future<void> claimDailyBonus() async {
    _currentProfile = UserProfile(
      uid: _currentProfile!.uid,
      name: _currentProfile!.name,
      email: _currentProfile!.email,
      avatar: _currentProfile!.avatar,
      timeBalance: _currentProfile!.timeBalance + 1.0,
      timeEarned: _currentProfile!.timeEarned,
      bio: _currentProfile!.bio,
    );

    _transactions.add(Transaction(
      id: 'tx_${DateTime.now().millisecondsSinceEpoch}',
      buyerId: 'SYSTEM',
      sellerId: _currentProfile!.uid,
      skillId: 'daily_grant',
      skillTitle: 'Community Liquidity Grant',
      amount: 1.0,
      status: 'completed',
      createdAt: DateTime.now(),
    ));

    notifyListeners();
  }

  List<Message> getMessagesForChat(String chatId) {
    return _messages[chatId] ?? [];
  }

  Future<void> sendMessage(String chatId, String text) async {
    final newMsg = Message(
      id: 'msg_${DateTime.now().millisecondsSinceEpoch}',
      senderId: _currentProfile!.uid,
      text: text,
      createdAt: DateTime.now(),
    );

    _messages.putIfAbsent(chatId, () => []).add(newMsg);

    final chatIndex = _chats.indexWhere((c) => c.id == chatId);
    if (chatIndex != -1) {
      _chats[chatIndex] = Chat(
        id: chatId,
        participants: _chats[chatIndex].participants,
        lastMessage: text,
        updatedAt: DateTime.now(),
      );
    }

    notifyListeners();
  }

  Future<void> updateProfile({required String name, required String bio}) async {
    _currentProfile = UserProfile(
      uid: _currentProfile!.uid,
      name: name,
      email: _currentProfile!.email,
      avatar: _currentProfile!.avatar,
      timeBalance: _currentProfile!.timeBalance,
      timeEarned: _currentProfile!.timeEarned,
      bio: bio,
    );
    notifyListeners();
  }
}
