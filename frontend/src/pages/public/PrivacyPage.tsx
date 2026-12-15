
import React from "react";
import { useState } from "react";

const POLICY_SECTIONS = [
  {
    id: "overview",
    title: "1. Tổng quan",
    content: [
      "MeMe là phần mềm quản lý tài chính cá nhân, hỗ trợ người dùng ghi chép các khoản thu nhập, chi tiêu, quản lý ngân sách, theo dõi tình hình tài chính và lập báo cáo thống kê.",
      "Chúng tôi hiểu rằng thông tin tài chính và dữ liệu cá nhân là những thông tin riêng tư. Vì vậy, MeMe xây dựng chính sách bảo mật này nhằm giải thích rõ cách thức thu thập, sử dụng, lưu trữ, bảo vệ và xử lý thông tin của người dùng khi sử dụng phần mềm.",
      "Khi đăng ký tài khoản hoặc sử dụng các tính năng của MeMe, người dùng cần đọc và hiểu các nội dung được quy định trong chính sách này."
    ]
  },
  {
    id: "collection",
    title: "2. Thông tin được thu thập",
    content: [
      "Tùy thuộc vào tính năng mà người dùng sử dụng, MeMe có thể xử lý các nhóm thông tin sau:"
    ],
    subsections: [
      {
        title: "2.1. Thông tin tài khoản",
        items: [
          "Họ và tên người dùng.",
          "Địa chỉ email đăng ký tài khoản.",
          "Số điện thoại nếu được cung cấp.",
          "Thông tin xác thực tài khoản và trạng thái hoạt động.",
          "Ảnh đại diện hoặc thông tin hồ sơ nếu người dùng thiết lập."
        ]
      },
      {
        title: "2.2. Thông tin tài chính cá nhân",
        items: [
          "Các khoản thu nhập và chi tiêu do người dùng nhập.",
          "Số tiền, thời gian và nội dung giao dịch.",
          "Danh mục thu nhập và chi tiêu.",
          "Ghi chú liên quan đến từng giao dịch.",
          "Thông tin ngân sách và mục tiêu tiết kiệm.",
          "Dữ liệu thống kê và báo cáo tài chính được tạo từ các giao dịch."
        ]
      },
      {
        title: "2.3. Thông tin kỹ thuật và sử dụng",
        items: [
          "Loại thiết bị, trình duyệt và hệ điều hành.",
          "Địa chỉ IP và thông tin kết nối khi cần thiết cho hoạt động bảo mật.",
          "Thời gian đăng nhập và các phiên hoạt động.",
          "Nhật ký hệ thống, thông tin lỗi và dữ liệu sử dụng các chức năng."
        ]
      },
      {
        title: "2.4. Thông tin xác minh",
        items: [
          "Mã xác thực OTP được gửi đến email trong quá trình đăng ký hoặc xác minh tài khoản.",
          "Thông tin phục vụ việc khôi phục mật khẩu.",
          "Các dữ liệu cần thiết để xác minh quyền sở hữu tài khoản."
        ]
      }
    ]
  },
  {
    id: "purpose",
    title: "3. Mục đích sử dụng thông tin",
    content: [
      "MeMe chỉ xử lý thông tin cá nhân trong phạm vi cần thiết cho các mục đích vận hành, cung cấp và cải thiện chất lượng dịch vụ."
    ],
    subsections: [
      {
        title: "3.1. Quản lý tài khoản",
        items: [
          "Tạo mới và duy trì tài khoản người dùng.",
          "Xác thực thông tin đăng nhập và bảo vệ tài khoản.",
          "Hỗ trợ thay đổi hoặc khôi phục mật khẩu.",
          "Gửi thông báo liên quan đến tài khoản."
        ]
      },
      {
        title: "3.2. Cung cấp chức năng quản lý tài chính",
        items: [
          "Ghi nhận và quản lý các khoản thu nhập, chi tiêu.",
          "Phân loại giao dịch theo từng danh mục.",
          "Tổng hợp số liệu và thống kê tình hình tài chính.",
          "Theo dõi ngân sách và mục tiêu tiết kiệm.",
          "Tạo báo cáo giúp người dùng đánh giá thói quen chi tiêu."
        ]
      },
      {
        title: "3.3. Cải thiện chất lượng phần mềm",
        items: [
          "Phân tích các lỗi kỹ thuật phát sinh trong quá trình sử dụng.",
          "Đánh giá hiệu suất và mức độ ổn định của hệ thống.",
          "Cải thiện giao diện và trải nghiệm người dùng.",
          "Nghiên cứu và phát triển các tính năng mới."
        ]
      },
      {
        title: "3.4. Đảm bảo an toàn hệ thống",
        items: [
          "Phát hiện các hành vi đăng nhập bất thường.",
          "Ngăn chặn truy cập trái phép và hành vi gây ảnh hưởng đến hệ thống.",
          "Kiểm tra và xử lý các sự cố bảo mật.",
          "Bảo vệ dữ liệu trước nguy cơ mất mát hoặc truy cập không được phép."
        ]
      }
    ]
  },
  {
    id: "processing",
    title: "4. Nguyên tắc xử lý dữ liệu",
    content: [
      "MeMe thực hiện việc xử lý dữ liệu cá nhân theo các nguyên tắc sau:"
    ],
    items: [
      "Minh bạch: Thông tin về việc thu thập và xử lý dữ liệu được trình bày rõ ràng để người dùng có thể tìm hiểu.",
      "Đúng mục đích: Dữ liệu được xử lý theo các mục đích đã thông báo và phù hợp với chức năng của phần mềm.",
      "Giới hạn phạm vi: Chỉ thu thập những thông tin cần thiết cho việc cung cấp và vận hành dịch vụ.",
      "Chính xác: Người dùng có thể cập nhật hoặc yêu cầu điều chỉnh thông tin cá nhân khi phát hiện sai sót.",
      "Bảo mật: Áp dụng các biện pháp kỹ thuật và quản lý phù hợp để hạn chế nguy cơ rò rỉ hoặc mất dữ liệu.",
      "Tuân thủ pháp luật: Việc xử lý dữ liệu phải phù hợp với quy định pháp luật hiện hành về bảo vệ dữ liệu cá nhân."
    ]
  },
  {
    id: "security",
    title: "5. Bảo vệ và an toàn thông tin",
    content: [
      "MeMe chú trọng bảo vệ dữ liệu cá nhân và dữ liệu tài chính của người dùng thông qua các biện pháp kỹ thuật và quản lý phù hợp với hệ thống."
    ],
    subsections: [
      {
        title: "5.1. Bảo vệ tài khoản",
        items: [
          "Sử dụng cơ chế xác thực để kiểm tra thông tin đăng nhập.",
          "Mật khẩu được xử lý bằng phương pháp băm mật khẩu thay vì lưu trực tiếp dưới dạng văn bản thông thường.",
          "Hạn chế các hành vi đăng nhập sai hoặc có dấu hiệu bất thường.",
          "Kiểm soát quyền truy cập theo vai trò người dùng và quản trị viên."
        ]
      },
      {
        title: "5.2. Bảo vệ dữ liệu",
        items: [
          "Kiểm soát quyền truy cập vào cơ sở dữ liệu.",
          "Hạn chế việc truy cập dữ liệu cá nhân từ những đối tượng không có thẩm quyền.",
          "Sử dụng kết nối an toàn khi truyền dữ liệu nếu được triển khai.",
          "Thực hiện các biện pháp sao lưu và khôi phục dữ liệu phù hợp với hạ tầng thực tế."
        ]
      },
      {
        title: "5.3. Giám sát và xử lý sự cố",
        items: [
          "Theo dõi nhật ký hoạt động nhằm phát hiện các dấu hiệu bất thường.",
          "Kiểm tra và khắc phục lỗi có nguy cơ ảnh hưởng đến dữ liệu.",
          "Thực hiện biện pháp hạn chế thiệt hại khi xảy ra sự cố bảo mật.",
          "Thông báo cho người dùng và cơ quan có thẩm quyền khi cần thiết theo quy định pháp luật."
        ]
      }
    ]
  },
  {
    id: "sharing",
    title: "6. Chia sẻ và cung cấp thông tin",
    content: [
      "MeMe không mua bán hoặc trao đổi dữ liệu cá nhân của người dùng nhằm mục đích thương mại. Việc chia sẻ thông tin chỉ được thực hiện trong những trường hợp cần thiết và có căn cứ phù hợp."
    ],
    subsections: [
      {
        title: "6.1. Nhà cung cấp dịch vụ",
        items: [
          "Các đơn vị cung cấp dịch vụ lưu trữ hoặc hạ tầng kỹ thuật.",
          "Các dịch vụ gửi email phục vụ đăng ký và xác thực tài khoản.",
          "Các nhà cung cấp hỗ trợ vận hành và bảo trì hệ thống."
        ]
      },
      {
        title: "6.2. Yêu cầu từ cơ quan có thẩm quyền",
        items: [
          "Cung cấp thông tin khi có yêu cầu hợp pháp từ cơ quan nhà nước có thẩm quyền.",
          "Thực hiện nghĩa vụ cung cấp dữ liệu theo quy định pháp luật."
        ]
      },
      {
        title: "6.3. Trường hợp có sự đồng ý",
        items: [
          "Chia sẻ thông tin với bên thứ ba khi người dùng đã được thông báo và đồng ý theo quy định.",
          "Không tự ý công khai dữ liệu giao dịch hoặc thông tin tài chính cá nhân của người dùng."
        ]
      }
    ]
  },
  {
    id: "storage",
    title: "7. Lưu trữ và thời hạn bảo quản dữ liệu",
    content: [
      "Thông tin của người dùng được lưu trữ trong hệ thống cơ sở dữ liệu phục vụ việc quản lý tài khoản và cung cấp các chức năng của MeMe.",
      "Thời gian lưu trữ được xác định dựa trên mục đích xử lý, thời gian người dùng sử dụng dịch vụ, yêu cầu kỹ thuật và nghĩa vụ pháp lý có liên quan.",
      "Khi dữ liệu không còn cần thiết cho mục đích xử lý và không thuộc trường hợp phải tiếp tục lưu giữ theo quy định pháp luật, MeMe sẽ thực hiện xóa, hủy hoặc ẩn danh dữ liệu theo quy trình phù hợp.",
      "Dữ liệu trong bản sao lưu có thể cần thêm thời gian để được loại bỏ theo chu kỳ sao lưu và quy trình kỹ thuật của hệ thống."
    ]
  },
  {
    id: "rights",
    title: "8. Quyền và trách nhiệm của người dùng",
    content: [
      "Người dùng có các quyền liên quan đến dữ liệu cá nhân theo quy định pháp luật hiện hành, bao gồm:"
    ],
    subsections: [
      {
        title: "8.1. Quyền của người dùng",
        items: [
          "Được biết về hoạt động thu thập và xử lý dữ liệu cá nhân.",
          "Được đồng ý hoặc từ chối việc xử lý dữ liệu trong các trường hợp pháp luật yêu cầu phải có sự đồng ý.",
          "Được xem và yêu cầu cung cấp thông tin cá nhân của mình.",
          "Được yêu cầu chỉnh sửa hoặc cập nhật dữ liệu không chính xác.",
          "Được yêu cầu xóa dữ liệu hoặc hạn chế xử lý dữ liệu khi có căn cứ phù hợp.",
          "Được phản đối việc xử lý dữ liệu trong các trường hợp pháp luật quy định.",
          "Được yêu cầu rút lại sự đồng ý đối với hoạt động xử lý dữ liệu dựa trên sự đồng ý.",
          "Được khiếu nại, tố cáo hoặc yêu cầu bồi thường khi quyền và lợi ích hợp pháp bị xâm phạm.",
          "Được thực hiện các quyền khác theo quy định pháp luật."
        ]
      },
      {
        title: "8.2. Trách nhiệm của người dùng",
        items: [
          "Cung cấp thông tin chính xác khi đăng ký tài khoản.",
          "Tự bảo quản mật khẩu và thông tin xác thực cá nhân.",
          "Không chia sẻ tài khoản cho người khác sử dụng trái phép.",
          "Đăng xuất khỏi tài khoản khi sử dụng thiết bị công cộng.",
          "Thông báo cho MeMe khi phát hiện dấu hiệu truy cập trái phép hoặc rò rỉ thông tin.",
          "Không sử dụng phần mềm để thực hiện các hành vi vi phạm pháp luật."
        ]
      }
    ]
  },
  {
    id: "account",
    title: "9. Xóa tài khoản và dữ liệu",
    content: [
      "Người dùng có quyền yêu cầu xóa tài khoản khi không còn nhu cầu sử dụng phần mềm MeMe.",
      "Khi tiếp nhận yêu cầu, hệ thống sẽ tiến hành xác minh quyền sở hữu tài khoản trước khi thực hiện các thao tác liên quan.",
      "Việc xóa tài khoản có thể dẫn đến mất quyền truy cập vào lịch sử giao dịch, báo cáo, ngân sách và các dữ liệu liên quan.",
      "Dữ liệu được xử lý xóa hoặc hủy theo quy trình kỹ thuật và quy định pháp luật. Một số thông tin có thể tiếp tục được lưu giữ nếu pháp luật yêu cầu hoặc cần thiết để giải quyết tranh chấp, bảo vệ quyền và lợi ích hợp pháp.",
      "Người dùng nên sao lưu các dữ liệu cần thiết trước khi gửi yêu cầu xóa tài khoản."
    ]
  },
  {
    id: "cookies",
    title: "10. Cookie và dữ liệu kỹ thuật",
    content: [
      "MeMe có thể sử dụng cookie hoặc các công nghệ lưu trữ tương tự để duy trì trạng thái đăng nhập, hỗ trợ xác thực, ghi nhớ thiết lập và cải thiện hoạt động của phần mềm.",
      "Các dữ liệu kỹ thuật có thể bao gồm thông tin trình duyệt, thiết bị, phiên truy cập và nhật ký hoạt động cần thiết cho việc vận hành hệ thống.",
      "Người dùng có thể quản lý hoặc hạn chế cookie thông qua cài đặt trình duyệt. Tuy nhiên, việc vô hiệu hóa một số cookie cần thiết có thể ảnh hưởng đến khả năng đăng nhập hoặc sử dụng một số chức năng."
    ]
  },
  {
    id: "thirdparty",
    title: "11. Dịch vụ và liên kết bên thứ ba",
    content: [
      "Trong quá trình hoạt động, MeMe có thể sử dụng các dịch vụ của bên thứ ba để hỗ trợ gửi email, lưu trữ dữ liệu hoặc cung cấp hạ tầng kỹ thuật.",
      "Các dịch vụ này có thể có chính sách bảo mật và điều khoản sử dụng riêng. Người dùng nên tìm hiểu các chính sách tương ứng khi truy cập hoặc sử dụng dịch vụ bên ngoài.",
      "MeMe không chịu trách nhiệm đối với các hoạt động xử lý dữ liệu độc lập của bên thứ ba nằm ngoài phạm vi kiểm soát hợp lý của mình, nhưng sẽ thực hiện các biện pháp phù hợp trong phạm vi trách nhiệm của hệ thống."
    ]
  },
  {
    id: "minors",
    title: "12. Bảo vệ thông tin người chưa thành niên",
    content: [
      "MeMe hướng đến việc bảo vệ quyền riêng tư của mọi người dùng. Việc thu thập và xử lý dữ liệu cá nhân của người chưa thành niên phải tuân thủ các quy định pháp luật hiện hành và yêu cầu về sự đồng ý của chủ thể có liên quan khi pháp luật quy định.",
      "Nếu phát hiện dữ liệu được cung cấp hoặc xử lý không phù hợp với quy định bảo vệ người chưa thành niên, MeMe sẽ xem xét và thực hiện biện pháp xử lý cần thiết theo quy định."
    ]
  },
  {
    id: "changes",
    title: "13. Thay đổi chính sách bảo mật",
    content: [
      "MeMe có quyền điều chỉnh, bổ sung hoặc cập nhật chính sách bảo mật khi có thay đổi về chức năng phần mềm, phương thức xử lý dữ liệu, yêu cầu kỹ thuật hoặc quy định pháp luật.",
      "Các thay đổi quan trọng sẽ được thông báo thông qua phần mềm, email hoặc phương thức liên hệ phù hợp.",
      "Phiên bản chính sách được công bố trên trang này là căn cứ để người dùng tham khảo. Người dùng nên thường xuyên kiểm tra nội dung cập nhật để nắm rõ các quy định mới."
    ]
  },
  {
    id: "contact",
    title: "14. Thông tin liên hệ và tiếp nhận yêu cầu",
    content: [
      "Nếu có câu hỏi, phản ánh hoặc yêu cầu liên quan đến việc thu thập, sử dụng và bảo vệ dữ liệu cá nhân, người dùng có thể liên hệ với MeMe thông qua các thông tin sau:"
    ],
    items: [
      "Đơn vị: Bộ phận hỗ trợ MeMe.",
      "Email: privacy@meme.app.",
      "Website: MeMe Finance.",
      "Nội dung yêu cầu: Quyền truy cập, chỉnh sửa, xóa dữ liệu, bảo mật tài khoản hoặc các vấn đề liên quan đến quyền riêng tư."
    ]
  }
];

const PrivacyPage: React.FC = () => {
  const [activeSection, setActiveSection] = useState("overview");

  const handleNavigate = (
    event: React.MouseEvent<HTMLAnchorElement>,
    id: string
  ) => {
    event.preventDefault();
    setActiveSection(id);
    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
    window.history.replaceState(null, "", `#${id}`);
  };

  return (
    <div className="min-h-screen bg-white text-gray-900">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">

        <div className="mb-10 border-b border-gray-200 pb-8">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900 md:text-4xl">
            Chính sách bảo mật
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-gray-600">
            Quy định về việc thu thập, sử dụng, lưu trữ và bảo vệ thông tin
            cá nhân của người dùng khi sử dụng phần mềm quản lý tài chính
            cá nhân MeMe.
          </p>
          <p className="mt-4 text-sm text-gray-500">
            Ngày cập nhật: 12/12/2026
          </p>
        </div>

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[250px_minmax(0,1fr)]">

          {/* Sidebar */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="border-l-2 border-gray-200 pl-4">
              <h2 className="mb-5 text-xs font-bold uppercase tracking-wider text-gray-500">
                Nội dung chính sách
              </h2>

              <nav className="space-y-1">
                {POLICY_SECTIONS.map((section) => (
                  <a
                    key={section.id}
                    href={`#${section.id}`}
                    onClick={(event) =>
                      handleNavigate(event, section.id)
                    }
                    className={`block border-l-2 -ml-[18px] py-2 pl-4 text-sm leading-5 transition-colors duration-200 ${
                      activeSection === section.id
                        ? "border-sky-500 font-semibold text-sky-600"
                        : "border-transparent text-gray-600 hover:text-sky-600 hover:border-sky-300"
                    }`}
                  >
                    {section.title}
                  </a>
                ))}
              </nav>
            </div>
          </aside>

          {/* Policy Content */}
          <main className="min-w-0">
            <div className="max-w-3xl">

              <p className="mb-10 text-sm leading-7 text-gray-600">
                Chính sách này áp dụng đối với người dùng đăng ký tài khoản
                và sử dụng các chức năng của phần mềm MeMe.
                Vui lòng đọc kỹ từng nội dung trước khi sử dụng dịch vụ.
              </p>

              {POLICY_SECTIONS.map((section) => (
                <section
                  key={section.id}
                  id={section.id}
                  className="mb-12 scroll-mt-28"
                >
                  <h2 className="mb-5 border-b border-gray-200 pb-3 text-xl font-bold text-gray-900">
                    {section.title}
                  </h2>

                  <div className="space-y-4">
                    {section.content?.map((paragraph, index) => (
                      <p
                        key={index}
                        className="text-[15px] leading-8 text-gray-700 text-justify"
                      >
                        {paragraph}
                      </p>
                    ))}
                  </div>

                  {section.subsections?.map((subsection) => (
                    <div key={subsection.title} className="mt-6">
                      <h3 className="mb-3 text-base font-semibold text-gray-900">
                        {subsection.title}
                      </h3>
                      <ul className="list-disc space-y-2 pl-6">
                        {subsection.items.map((item, index) => (
                          <li
                            key={index}
                            className="text-[15px] leading-7 text-gray-700 text-justify"
                          >
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}

                  {section.items && (
                    <ul className="mt-5 list-disc space-y-3 pl-6">
                      {section.items.map((item, index) => (
                        <li
                          key={index}
                          className="text-[15px] leading-7 text-gray-700 text-justify"
                        >
                          {item}
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}

              <div className="border-t border-gray-200 pt-6">
                <p className="text-sm leading-7 text-gray-600">
                  MeMe trân trọng sự tin tưởng của người dùng.
                  Chúng tôi cam kết không ngừng cải thiện các biện pháp
                  bảo vệ dữ liệu và nâng cao tính an toàn trong quá trình
                  cung cấp dịch vụ quản lý tài chính cá nhân.
                </p>
              </div>

            </div>
          </main>

        </div>
      </div>
    </div>
  );
};

export default PrivacyPage;
