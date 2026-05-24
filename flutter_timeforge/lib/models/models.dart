class UserProfile {
  final String uid;
  final String name;
  final String email;
  final String avatar;
  final double timeBalance;
  final double timeEarned;
  final String bio;
  final double rating;
  final DateTime? createdAt;

  UserProfile({
    required this.uid,
    required this.name,
    required this.email,
    required this.avatar,
    required this.timeBalance,
    required this.timeEarned,
    required this.bio,
    this.rating = 5.0,
    this.createdAt,
  });

  factory UserProfile.fromMap(Map<String, dynamic> data, String id) {
    return UserProfile(
      uid: id,
      name: data['name'] ?? 'Anonymous',
      email: data['email'] ?? '',
      avatar: data['avatar'] ?? 'https://api.dicebear.com/7.x/avataaars/svg?seed=$id',
      timeBalance: (data['time_balance'] as num?)?.toDouble() ?? 5.0,
      timeEarned: (data['time_earned'] as num?)?.toDouble() ?? 0.0,
      bio: data['bio'] ?? '',
      rating: (data['rating'] as num?)?.toDouble() ?? 5.0,
      createdAt: data['createdAt'] != null ? DateTime.tryParse(data['createdAt'].toString()) : null,
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'uid': uid,
      'name': name,
      'email': email,
      'avatar': avatar,
      'time_balance': timeBalance,
      'time_earned': timeEarned,
      'bio': bio,
      'rating': rating,
      'createdAt': createdAt?.toIso8601String(),
    };
  }
}

class Skill {
  final String id;
  final String title;
  final String description;
  final double hourlyRate;
  final String category;
  final String ownerId;
  final String ownerName;
  final String ownerAvatar;
  final DateTime? createdAt;

  Skill({
    required this.id,
    required this.title,
    required this.description,
    required this.hourlyRate,
    required this.category,
    required this.ownerId,
    required this.ownerName,
    required this.ownerAvatar,
    this.createdAt,
  });

  factory Skill.fromMap(Map<String, dynamic> data, String id) {
    return Skill(
      id: id,
      title: data['title'] ?? '',
      description: data['description'] ?? '',
      hourlyRate: (data['hourly_rate'] as num?)?.toDouble() ?? 1.0,
      category: data['category'] ?? 'General',
      ownerId: data['ownerId'] ?? '',
      ownerName: data['ownerName'] ?? 'Anonymous',
      ownerAvatar: data['ownerAvatar'] ?? '',
      createdAt: data['createdAt'] != null ? DateTime.tryParse(data['createdAt'].toString()) : null,
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'title': title,
      'description': description,
      'hourly_rate': hourlyRate,
      'category': category,
      'ownerId': ownerId,
      'ownerName': ownerName,
      'ownerAvatar': ownerAvatar,
      'createdAt': createdAt?.toIso8601String(),
    };
  }
}

class Transaction {
  final String id;
  final String buyerId;
  final String sellerId;
  final String skillId;
  final String skillTitle;
  final double amount;
  final String status; // 'pending', 'completed', 'declined'
  final DateTime? createdAt;

  Transaction({
    required this.id,
    required this.buyerId,
    required this.sellerId,
    required this.skillId,
    required this.skillTitle,
    required this.amount,
    required this.status,
    this.createdAt,
  });

  factory Transaction.fromMap(Map<String, dynamic> data, String id) {
    return Transaction(
      id: id,
      buyerId: data['buyerId'] ?? '',
      sellerId: data['sellerId'] ?? '',
      skillId: data['skillId'] ?? '',
      skillTitle: data['skillTitle'] ?? '',
      amount: (data['amount'] as num?)?.toDouble() ?? 0.0,
      status: data['status'] ?? 'pending',
      createdAt: data['createdAt'] != null ? DateTime.tryParse(data['createdAt'].toString()) : null,
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'buyerId': buyerId,
      'sellerId': sellerId,
      'skillId': skillId,
      'skillTitle': skillTitle,
      'amount': amount,
      'status': status,
      'createdAt': createdAt?.toIso8601String(),
    };
  }
}

class Chat {
  final String id;
  final List<String> participants;
  final String lastMessage;
  final DateTime? updatedAt;

  Chat({
    required this.id,
    required this.participants,
    required this.lastMessage,
    this.updatedAt,
  });

  factory Chat.fromMap(Map<String, dynamic> data, String id) {
    return Chat(
      id: id,
      participants: List<String>.from(data['participants'] ?? []),
      lastMessage: data['lastMessage'] ?? '',
      updatedAt: data['updatedAt'] != null ? DateTime.tryParse(data['updatedAt'].toString()) : null,
    );
  }
}

class Message {
  final String id;
  final String senderId;
  final String text;
  final DateTime? createdAt;

  Message({
    required this.id,
    required this.senderId,
    required this.text,
    this.createdAt,
  });

  factory Message.fromMap(Map<String, dynamic> data, String id) {
    return Message(
      id: id,
      senderId: data['senderId'] ?? '',
      text: data['text'] ?? '',
      createdAt: data['createdAt'] != null ? DateTime.tryParse(data['createdAt'].toString()) : null,
    );
  }
}
