import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../services/firebase_service.dart';

class WalletScreen extends StatelessWidget {
  const WalletScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final service = Provider.of<FirebaseService>(context);
    final profile = service.currentProfile;
    final txs = service.transactions.reversed.toList();

    return Scaffold(
      backgroundColor: const Color(0xFFF9FAFB),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Your Time Vault',
              style: TextStyle(
                fontSize: 22,
                fontWeight: FontWeight.black,
                color: Color(0xFF1E293B),
              ),
            ),
            const SizedBox(height: 16),
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(24),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(20),
                border: Border.all(color: const Color(0xFFE2E8F0)),
              ),
              child: Column(
                children: [
                  const Text(
                    'AVAILABLE BALANCE',
                    style: TextStyle(
                      fontSize: 12,
                      fontWeight: FontWeight.bold,
                      letterSpacing: 1.0,
                      color: Colors.grey,
                    ),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    profile != null ? '${profile.timeBalance.toStringAsFixed(2)} HR' : '0.00 HR',
                    style: const TextStyle(
                      fontSize: 36,
                      fontWeight: FontWeight.w900,
                      color: Color(0xFF0F766E),
                    ),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    'Lifetime Earned: ${profile?.timeEarned.toStringAsFixed(1) ?? "0.0"} HR',
                    style: const TextStyle(
                      fontSize: 13,
                      color: Colors.grey,
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 24),
            const Text(
              'Ledger Activity',
              style: TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.bold,
                color: Color(0xFF1E293B),
              ),
            ),
            const SizedBox(height: 12),
            Expanded(
              child: txs.isEmpty
                  ? const Center(
                      child: Text('No transaction history on this forge yet.'),
                    )
                  : ListView.builder(
                      itemCount: txs.length,
                      physics: const BouncingScrollPhysics(),
                      itemBuilder: (context, index) {
                        final tx = txs[index];
                        final isEarning = tx.sellerId == profile?.uid;

                        return Card(
                          color: Colors.white,
                          elevation: 0,
                          margin: const EdgeInsets.only(bottom: 8),
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(12),
                            side: const BorderSide(color: Color(0xFFE2E8F0)),
                          ),
                          child: ListTile(
                            leading: CircleAvatar(
                              backgroundColor: isEarning
                                  ? const Color(0xFFECFDF5)
                                  : const Color(0xFFFEF2F2),
                              child: Icon(
                                isEarning ? Icons.add_circle_outline : Icons.remove_circle_outline,
                                color: isEarning ? Colors.green : Colors.red,
                              ),
                            ),
                            title: Text(
                              tx.skillTitle,
                              style: const TextStyle(
                                fontWeight: FontWeight.bold,
                                fontSize: 14,
                              ),
                            ),
                            subtitle: Text(
                              tx.createdAt != null
                                  ? '${tx.createdAt!.day}/${tx.createdAt!.month} @ ${tx.createdAt!.hour}:${tx.createdAt!.minute.toString().padLeft(2, '0')}'
                                  : 'System Event',
                              style: const TextStyle(fontSize: 11),
                            ),
                            trailing: Text(
                              '${isEarning ? "+" : "-"}${tx.amount.toStringAsFixed(1)} HR',
                              style: TextStyle(
                                fontWeight: FontWeight.black,
                                color: isEarning ? Colors.green : Colors.red,
                              ),
                            ),
                          ),
                        );
                      },
                    ),
            ),
          ],
        ),
      ),
    );
  }
}
