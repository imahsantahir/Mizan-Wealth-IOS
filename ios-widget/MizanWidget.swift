import WidgetKit
import SwiftUI

struct MizanEntry: TimelineEntry {
    let date: Date
    let nudge: String
}

struct MizanProvider: TimelineProvider {
    private static let nudges = [
        "Check today's Safe to Spend before you buy",
        "Log today's spend in 2 taps to keep your streak",
        "Ask Mizi where your biggest spending leak is",
        "Review upcoming bills & stay ahead of payday"
    ]

    private func pickNudge(for date: Date) -> String {
        let hour = Calendar.current.component(.hour, from: date)
        return Self.nudges[(hour / 6) % Self.nudges.count]
    }

    func placeholder(in context: Context) -> MizanEntry {
        MizanEntry(date: Date(), nudge: Self.nudges[0])
    }
    func getSnapshot(in context: Context, completion: @escaping (MizanEntry) -> Void) {
        completion(MizanEntry(date: Date(), nudge: pickNudge(for: Date())))
    }
    func getTimeline(in context: Context, completion: @escaping (Timeline<MizanEntry>) -> Void) {
        let now = Date()
        let entries = (0..<4).compactMap { i -> MizanEntry? in
            guard let d = Calendar.current.date(byAdding: .hour, value: i * 6, to: now) else { return nil }
            return MizanEntry(date: d, nudge: pickNudge(for: d))
        }
        completion(Timeline(entries: entries.isEmpty ? [MizanEntry(date: now, nudge: Self.nudges[0])] : entries, policy: .atEnd))
    }
}

struct MizanQuickPill: View {
    let emoji: String
    let label: String
    let urlString: String
    let accent: Color

    var body: some View {
        Link(destination: URL(string: urlString)!) {
            VStack(spacing: 3) {
                Text(emoji)
                    .font(.system(size: 16))
                Text(label)
                    .font(.system(size: 10.5, weight: .semibold, design: .rounded))
                    .foregroundColor(accent)
                    .lineLimit(1)
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)
            .padding(.vertical, 5)
            .padding(.horizontal, 4)
            .background(Color.white.opacity(0.09))
            .overlay(
                RoundedRectangle(cornerRadius: 14, style: .continuous)
                    .stroke(Color.white.opacity(0.14), lineWidth: 1)
            )
            .clipShape(RoundedRectangle(cornerRadius: 14, style: .continuous))
        }
    }
}

struct MizanWidgetEntryView: View {
    @Environment(\.widgetFamily) var family
    var entry: MizanProvider.Entry

    private let bgGradient = LinearGradient(
        colors: [
            Color(red: 0.051, green: 0.149, blue: 0.129),
            Color(red: 0.035, green: 0.090, blue: 0.106),
            Color(red: 0.027, green: 0.051, blue: 0.078)
        ],
        startPoint: .topLeading,
        endPoint: .bottomTrailing
    )
    private let emerald = Color(red: 0.0, green: 0.62, blue: 0.40)
    private let mint = Color(red: 0.43, green: 0.91, blue: 0.72)
    private let gold = Color(red: 0.988, green: 0.827, blue: 0.302)

    var body: some View {
        switch family {
        case .accessoryCircular:
            ZStack {
                AccessoryWidgetBackground()
                Image(systemName: "plus")
                    .font(.system(size: 22, weight: .bold))
            }
            .widgetURL(URL(string: "mizanwealth://quickadd?quickadd=1"))

        case .systemSmall:
            VStack(alignment: .leading, spacing: 8) {
                HStack(spacing: 6) {
                    Circle().fill(emerald).frame(width: 9, height: 9)
                    Text("Mizan")
                        .font(.system(size: 13.5, weight: .bold, design: .rounded))
                        .foregroundColor(.white)
                    Spacer()
                    Text("🔥 Daily")
                        .font(.system(size: 9.5, weight: .bold, design: .rounded))
                        .foregroundColor(gold)
                        .padding(.horizontal, 7)
                        .padding(.vertical, 3)
                        .background(gold.opacity(0.16))
                        .clipShape(Capsule())
                }
                Link(destination: URL(string: "mizanwealth://mizi?mizi=1")!) {
                    Text("🤖 " + entry.nudge)
                        .font(.system(size: 10.5, weight: .medium, design: .rounded))
                        .foregroundColor(Color.white.opacity(0.88))
                        .lineLimit(2)
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .padding(8)
                        .background(emerald.opacity(0.16))
                        .overlay(
                            RoundedRectangle(cornerRadius: 12, style: .continuous)
                                .stroke(emerald.opacity(0.35), lineWidth: 1)
                        )
                        .clipShape(RoundedRectangle(cornerRadius: 12, style: .continuous))
                }
                Spacer(minLength: 0)
                Link(destination: URL(string: "mizanwealth://quickadd?quickadd=1")!) {
                    HStack(spacing: 5) {
                        Image(systemName: "plus.circle.fill")
                            .font(.system(size: 14, weight: .bold))
                        Text("Log Expense")
                            .font(.system(size: 12, weight: .bold, design: .rounded))
                    }
                    .foregroundColor(.white)
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 9)
                    .background(emerald)
                    .clipShape(Capsule())
                }
            }
            .padding(13)
            .containerBackground(for: .widget) { bgGradient }

        default:
            VStack(spacing: 9) {
                HStack(spacing: 8) {
                    Circle().fill(emerald).frame(width: 9, height: 9)
                    Text("Mizan Wealth")
                        .font(.system(size: 14.5, weight: .bold, design: .rounded))
                        .foregroundColor(.white)
                    Text("🔥 Daily Check-in")
                        .font(.system(size: 10, weight: .bold, design: .rounded))
                        .foregroundColor(gold)
                        .padding(.horizontal, 8)
                        .padding(.vertical, 3)
                        .background(gold.opacity(0.16))
                        .clipShape(Capsule())
                    Spacer()
                    Link(destination: URL(string: "mizanwealth://quickadd?quickadd=1")!) {
                        HStack(spacing: 4) {
                            Image(systemName: "plus")
                                .font(.system(size: 11, weight: .heavy))
                            Text("Log")
                                .font(.system(size: 12, weight: .bold, design: .rounded))
                        }
                        .foregroundColor(.white)
                        .padding(.horizontal, 14)
                        .padding(.vertical, 7)
                        .background(emerald)
                        .clipShape(Capsule())
                    }
                }

                Link(destination: URL(string: "mizanwealth://mizi?mizi=1")!) {
                    HStack(spacing: 8) {
                        Text("🤖")
                            .font(.system(size: 16))
                        Text("Mizi: " + entry.nudge)
                            .font(.system(size: 11.5, weight: .semibold, design: .rounded))
                            .foregroundColor(Color.white.opacity(0.92))
                            .lineLimit(1)
                        Spacer()
                        Image(systemName: "chevron.right")
                            .font(.system(size: 11, weight: .bold))
                            .foregroundColor(mint)
                    }
                    .padding(.horizontal, 11)
                    .padding(.vertical, 8)
                    .background(emerald.opacity(0.16))
                    .overlay(
                        RoundedRectangle(cornerRadius: 14, style: .continuous)
                            .stroke(emerald.opacity(0.36), lineWidth: 1)
                    )
                    .clipShape(RoundedRectangle(cornerRadius: 14, style: .continuous))
                }

                HStack(spacing: 7) {
                    MizanQuickPill(emoji: "✨", label: "AI Log", urlString: "mizanwealth://quickadd?quickadd=1&mode=ai", accent: mint)
                    MizanQuickPill(emoji: "🎙️", label: "Voice", urlString: "mizanwealth://quickadd?quickadd=1&mode=ai&action=voice", accent: .white)
                    MizanQuickPill(emoji: "📸", label: "Scan", urlString: "mizanwealth://quickadd?quickadd=1&mode=ai&action=photo", accent: .white)
                    MizanQuickPill(emoji: "🤖", label: "Mizi", urlString: "mizanwealth://mizi?mizi=1", accent: mint)
                }
                .frame(maxHeight: .infinity)
            }
            .padding(14)
            .containerBackground(for: .widget) { bgGradient }
        }
    }
}

@main
struct MizanQuickAddWidget: Widget {
    let kind: String = "MizanQuickAddWidget"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: MizanProvider()) { entry in
            MizanWidgetEntryView(entry: entry)
        }
        .configurationDisplayName("Mizan Daily & Mizi")
        .description("Daily spending nudges from Mizi plus 2-tap expense logging from your Home or Lock Screen.")
        .supportedFamilies([.systemSmall, .systemMedium, .accessoryCircular])
    }
}
