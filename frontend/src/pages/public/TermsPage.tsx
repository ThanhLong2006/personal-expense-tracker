
import React, { useState } from "react";

interface TermSection {
  id: string;
  title: string;
  content?: string[];
  subsections?: {
    title: string;
    content: string[];
  }[];
  items?: string[];
}

const TERMS_SECTIONS: TermSection[] = [
  {
    id: "acceptance",
    title: "1. Chấp nhận điều khoản sử dụng",
    content: [
      "Chào mừng bạn đến với MeMe – phần mềm quản lý tài chính cá nhân được phát triển nhằm hỗ trợ người dùng ghi chép thu nhập, theo dõi chi tiêu, quản lý ngân sách và đánh giá tình hình tài chính cá nhân.",
      "Điều khoản sử dụng này quy định các quyền, nghĩa vụ và trách nhiệm giữa MeMe và người dùng trong quá trình đăng ký, truy cập và sử dụng phần mềm.",
      "Bằng việc đăng ký tài khoản hoặc tiếp tục sử dụng MeMe, người dùng xác nhận đã đọc, hiểu và đồng ý tuân thủ các điều khoản được quy định tại đây.",
      "Nếu không đồng ý với bất kỳ nội dung nào trong điều khoản sử dụng, người dùng cần ngừng sử dụng phần mềm và không tiếp tục truy cập các chức năng yêu cầu tài khoản."
    ]
  },
  {
    id: "account",
    title: "2. Quy định về tài khoản người dùng",
    content: [
      "Để sử dụng các chức năng quản lý tài chính cá nhân, người dùng cần đăng ký và tạo tài khoản trên hệ thống MeMe. Việc đăng ký phải được thực hiện bằng thông tin hợp lệ và chính xác."
    ],
    subsections: [
      {
        title: "2.1. Điều kiện đăng ký",
        content: [
          "Người dùng phải cung cấp các thông tin cần thiết theo biểu mẫu đăng ký của hệ thống, bao gồm địa chỉ email và các thông tin tài khoản được yêu cầu.",
          "Người dùng chịu trách nhiệm về tính chính xác, đầy đủ và cập nhật của thông tin đã cung cấp.",
          "Không được sử dụng thông tin giả mạo hoặc thông tin của người khác để đăng ký tài khoản trái phép."
        ]
      },
      {
        title: "2.2. Bảo mật tài khoản",
        content: [
          "Người dùng có trách nhiệm bảo quản mật khẩu và các thông tin xác thực tài khoản.",
          "Không chia sẻ mật khẩu hoặc thông tin đăng nhập cho người khác khi chưa có sự cân nhắc về rủi ro bảo mật.",
          "Người dùng cần đăng xuất sau khi sử dụng tài khoản trên thiết bị công cộng hoặc thiết bị không thuộc quyền kiểm soát của mình.",
          "Khi phát hiện dấu hiệu đăng nhập bất thường, mất quyền kiểm soát tài khoản hoặc nghi ngờ bị truy cập trái phép, người dùng cần thông báo cho bộ phận hỗ trợ MeMe."
        ]
      },
      {
        title: "2.3. Quyền quản lý tài khoản",
        content: [
          "Người dùng được phép cập nhật các thông tin cá nhân mà hệ thống hỗ trợ chỉnh sửa.",
          "Người dùng có thể thay đổi mật khẩu và thực hiện quy trình khôi phục tài khoản theo hướng dẫn của hệ thống.",
          "Mỗi tài khoản chỉ được sử dụng theo phạm vi quyền truy cập được cấp và không được tự ý chuyển nhượng hoặc mua bán tài khoản."
        ]
      }
    ]
  },
  {
    id: "services",
    title: "3. Phạm vi dịch vụ và chức năng",
    content: [
      "MeMe cung cấp các chức năng hỗ trợ quản lý tài chính cá nhân. Tùy theo phiên bản và tình trạng triển khai, các chức năng có thể bao gồm:"
    ],
    subsections: [
      {
        title: "3.1. Quản lý thu nhập và chi tiêu",
        content: [
          "Cho phép người dùng ghi nhận các khoản thu nhập và chi tiêu phát sinh trong quá trình sinh hoạt.",
          "Hỗ trợ phân loại giao dịch theo các danh mục phù hợp như ăn uống, đi lại, học tập, giải trí và các khoản chi khác.",
          "Cho phép người dùng xem, chỉnh sửa hoặc xóa các giao dịch thuộc phạm vi tài khoản của mình.",
          "Người dùng chịu trách nhiệm về tính chính xác của số tiền, thời gian và nội dung giao dịch được nhập vào hệ thống."
        ]
      },
      {
        title: "3.2. Quản lý ngân sách",
        content: [
          "Hỗ trợ thiết lập ngân sách theo từng danh mục hoặc khoảng thời gian.",
          "Theo dõi tình hình sử dụng ngân sách dựa trên dữ liệu giao dịch đã được ghi nhận.",
          "Cung cấp thông tin giúp người dùng đánh giá mức độ chi tiêu so với kế hoạch đã thiết lập."
        ]
      },
      {
        title: "3.3. Thống kê và báo cáo tài chính",
        content: [
          "Tổng hợp dữ liệu thu nhập và chi tiêu theo ngày, tháng hoặc khoảng thời gian được hỗ trợ.",
          "Cung cấp các báo cáo và biểu đồ thống kê để người dùng theo dõi tình hình tài chính.",
          "Các số liệu báo cáo được tổng hợp dựa trên dữ liệu do người dùng nhập và lưu trữ trong hệ thống."
        ]
      },
      {
        title: "3.4. Phân tích và dự báo tài chính",
        content: [
          "Trong trường hợp được triển khai, MeMe có thể cung cấp các chức năng phân tích dữ liệu và dự báo xu hướng chi tiêu nhằm hỗ trợ người dùng lập kế hoạch tài chính.",
          "Các kết quả phân tích chỉ mang tính chất tham khảo, được tạo ra dựa trên dữ liệu có sẵn và không đảm bảo phản ánh chính xác mọi tình huống tài chính trong tương lai."
        ]
      }
    ]
  },
  {
    id: "financial-data",
    title: "4. Quy định về dữ liệu giao dịch tài chính",
    content: [
      "Dữ liệu tài chính cá nhân là thông tin do người dùng cung cấp và quản lý trong tài khoản MeMe. Người dùng cần tuân thủ các quy định sau:"
    ],
    items: [
      "Nhập thông tin giao dịch trung thực và phù hợp với thực tế.",
      "Không cố tình nhập dữ liệu sai lệch nhằm gây ảnh hưởng đến hoạt động của hệ thống.",
      "Không sử dụng chức năng quản lý giao dịch để lưu trữ hoặc thực hiện các hoạt động vi phạm pháp luật.",
      "Không tự ý truy cập, chỉnh sửa hoặc xóa dữ liệu thuộc tài khoản của người khác.",
      "Chủ động kiểm tra các giao dịch và số liệu thống kê để đảm bảo thông tin được ghi nhận chính xác.",
      "Tự lưu giữ bản sao của những dữ liệu quan trọng khi cần thiết.",
      "Chịu trách nhiệm về các quyết định tài chính được đưa ra dựa trên dữ liệu cá nhân đã nhập."
    ],
    subsections: [
      {
        title: "4.1. Quyền sở hữu và quản lý dữ liệu",
        content: [
          "Dữ liệu giao dịch do người dùng tạo ra trong quá trình sử dụng phần mềm được quản lý theo tài khoản tương ứng.",
          "MeMe không được tự ý sử dụng dữ liệu tài chính cá nhân ngoài các mục đích xử lý đã được thông báo, trừ trường hợp có căn cứ hợp pháp.",
          "Người dùng có quyền yêu cầu truy cập, chỉnh sửa hoặc xóa dữ liệu cá nhân theo chính sách bảo mật và quy định pháp luật."
        ]
      }
    ]
  },
  {
    id: "user-obligations",
    title: "5. Quyền và nghĩa vụ của người dùng",
    subsections: [
      {
        title: "5.1. Quyền của người dùng",
        content: [
          "Được đăng ký và sử dụng các chức năng của MeMe theo phạm vi dịch vụ được cung cấp.",
          "Được quản lý, theo dõi và cập nhật dữ liệu tài chính thuộc tài khoản cá nhân.",
          "Được tiếp cận thông tin hướng dẫn sử dụng và các thông báo liên quan đến phần mềm.",
          "Được yêu cầu hỗ trợ khi gặp sự cố trong quá trình sử dụng.",
          "Được yêu cầu bảo vệ thông tin cá nhân và dữ liệu tài chính theo chính sách bảo mật.",
          "Được gửi phản hồi, khiếu nại hoặc đề xuất cải thiện chất lượng dịch vụ."
        ]
      },
      {
        title: "5.2. Nghĩa vụ của người dùng",
        content: [
          "Tuân thủ các quy định trong điều khoản sử dụng và chính sách bảo mật.",
          "Cung cấp thông tin chính xác khi đăng ký và sử dụng tài khoản.",
          "Chủ động bảo vệ thông tin đăng nhập và dữ liệu cá nhân.",
          "Không thực hiện các hành vi gây ảnh hưởng đến hoạt động bình thường của hệ thống.",
          "Không khai thác, sao chép hoặc sử dụng trái phép dữ liệu của người dùng khác.",
          "Thông báo kịp thời cho MeMe khi phát hiện lỗi hoặc vấn đề có nguy cơ ảnh hưởng đến an toàn hệ thống."
        ]
      }
    ]
  },
  {
    id: "prohibited",
    title: "6. Các hành vi bị nghiêm cấm",
    content: [
      "Để đảm bảo môi trường sử dụng an toàn, ổn định và công bằng, người dùng không được thực hiện các hành vi sau:"
    ],
    items: [
      "Sử dụng phần mềm cho mục đích vi phạm pháp luật.",
      "Giả mạo danh tính hoặc sử dụng thông tin cá nhân của người khác trái phép.",
      "Truy cập trái phép vào tài khoản, dữ liệu hoặc khu vực quản trị của hệ thống.",
      "Tìm cách vượt qua cơ chế xác thực và phân quyền truy cập.",
      "Can thiệp, sửa đổi hoặc phá hoại cơ sở dữ liệu của phần mềm.",
      "Phát tán mã độc, virus hoặc các chương trình gây nguy hiểm cho hệ thống.",
      "Sử dụng công cụ tự động để gửi yêu cầu bất thường hoặc gây quá tải dịch vụ.",
      "Thu thập, sao chép hoặc khai thác thông tin cá nhân của người dùng khác khi chưa có căn cứ hợp pháp.",
      "Sử dụng lỗ hổng kỹ thuật để chiếm quyền truy cập hoặc gây thiệt hại cho hệ thống.",
      "Sao chép, phân phối hoặc khai thác trái phép mã nguồn, giao diện và các tài sản trí tuệ thuộc quyền sở hữu hợp pháp của chủ thể liên quan."
    ],
    subsections: [
      {
        title: "6.1. Xử lý hành vi vi phạm",
        content: [
          "Khi phát hiện hành vi vi phạm, MeMe có quyền kiểm tra, xác minh và áp dụng các biện pháp xử lý phù hợp với tính chất và mức độ vi phạm.",
          "Các biện pháp có thể bao gồm cảnh báo, hạn chế chức năng, tạm khóa hoặc chấm dứt quyền sử dụng tài khoản khi có căn cứ phù hợp.",
          "Trường hợp có dấu hiệu vi phạm pháp luật, sự việc có thể được chuyển đến cơ quan có thẩm quyền theo quy định."
        ]
      }
    ]
  },
  {
    id: "admin",
    title: "7. Quyền và trách nhiệm của quản trị viên",
    content: [
      "Quản trị viên là người được hệ thống cấp quyền quản lý nhằm đảm bảo hoạt động của phần mềm MeMe được duy trì ổn định và an toàn."
    ],
    subsections: [
      {
        title: "7.1. Quyền của quản trị viên",
        content: [
          "Quản lý tài khoản người dùng trong phạm vi quyền hạn được cấp.",
          "Theo dõi trạng thái hoạt động và các thông tin quản lý cần thiết của hệ thống.",
          "Kiểm tra và xử lý các trường hợp vi phạm quy định sử dụng.",
          "Thực hiện các thao tác quản trị và hỗ trợ kỹ thuật theo chức năng được phân quyền.",
          "Tạm khóa hoặc hạn chế tài khoản khi có căn cứ về nguy cơ mất an toàn hoặc vi phạm điều khoản."
        ]
      },
      {
        title: "7.2. Trách nhiệm của quản trị viên",
        content: [
          "Không sử dụng quyền quản trị để truy cập hoặc khai thác trái phép dữ liệu cá nhân.",
          "Bảo mật thông tin đăng nhập và quyền truy cập quản trị.",
          "Chỉ xử lý dữ liệu người dùng khi có mục đích công việc hợp pháp và phù hợp với quyền hạn.",
          "Không tự ý tiết lộ thông tin tài chính và dữ liệu cá nhân cho người không có thẩm quyền.",
          "Thực hiện các biện pháp cần thiết nhằm duy trì tính an toàn và ổn định của hệ thống."
        ]
      }
    ]
  },
  {
    id: "privacy",
    title: "8. Quyền riêng tư và bảo vệ dữ liệu",
    content: [
      "MeMe tôn trọng quyền riêng tư và cam kết áp dụng các biện pháp phù hợp nhằm bảo vệ thông tin cá nhân và dữ liệu tài chính của người dùng.",
      "Việc thu thập, xử lý, lưu trữ, chia sẻ và bảo vệ dữ liệu được thực hiện theo Chính sách bảo mật của MeMe và quy định pháp luật hiện hành.",
      "Người dùng cần tham khảo Chính sách bảo mật để hiểu rõ các loại thông tin được thu thập, mục đích sử dụng, thời hạn lưu trữ và quyền của mình đối với dữ liệu cá nhân.",
      "Trong trường hợp có sự khác biệt giữa nội dung điều khoản sử dụng và chính sách bảo mật về vấn đề xử lý dữ liệu cá nhân, các quy định về bảo vệ dữ liệu được áp dụng theo chính sách bảo mật và pháp luật có liên quan."
    ]
  },
  {
    id: "intellectual",
    title: "9. Quyền sở hữu trí tuệ",
    content: [
      "Các thành phần thuộc quyền sở hữu hợp pháp của MeMe hoặc bên cấp phép tương ứng, bao gồm giao diện phần mềm, thiết kế, logo, tên thương hiệu, nội dung, mã nguồn và các tài liệu liên quan, được bảo vệ theo quy định pháp luật về sở hữu trí tuệ.",
      "Người dùng được quyền sử dụng phần mềm cho mục đích cá nhân trong phạm vi chức năng được cung cấp.",
      "Người dùng không được tự ý sao chép, sửa đổi, phân phối, kinh doanh hoặc khai thác các thành phần thuộc quyền sở hữu trí tuệ của MeMe khi chưa được cho phép.",
      "Các dữ liệu cá nhân và nội dung do người dùng tự tạo vẫn được xử lý theo các quyền hợp pháp của người dùng và quy định về bảo vệ dữ liệu."
    ]
  },
  {
    id: "liability",
    title: "10. Giới hạn trách nhiệm",
    content: [
      "MeMe nỗ lực duy trì hoạt động ổn định và cung cấp các chức năng quản lý tài chính chính xác trong phạm vi khả năng kỹ thuật. Tuy nhiên, phần mềm không thể đảm bảo hoạt động liên tục trong mọi điều kiện."
    ],
    subsections: [
      {
        title: "10.1. Tính chính xác của dữ liệu",
        content: [
          "Các kết quả thống kê và báo cáo phụ thuộc vào thông tin do người dùng nhập vào hệ thống.",
          "MeMe không thể đảm bảo tính chính xác của dữ liệu nếu người dùng cung cấp thông tin sai lệch, thiếu hoặc không đầy đủ.",
          "Người dùng có trách nhiệm kiểm tra thông tin trước khi sử dụng kết quả thống kê để đưa ra quyết định."
        ]
      },
      {
        title: "10.2. Gián đoạn dịch vụ",
        content: [
          "Dịch vụ có thể bị gián đoạn do bảo trì, nâng cấp, lỗi kỹ thuật, sự cố hạ tầng mạng hoặc các nguyên nhân khách quan khác.",
          "MeMe sẽ cố gắng triển khai các biện pháp khắc phục phù hợp nhằm hạn chế ảnh hưởng đến quá trình sử dụng.",
          "Trong phạm vi pháp luật cho phép, MeMe không chịu trách nhiệm đối với những thiệt hại phát sinh từ các sự kiện bất khả kháng hoặc nguyên nhân nằm ngoài khả năng kiểm soát hợp lý."
        ]
      },
      {
        title: "10.3. Tính chất của dịch vụ",
        content: [
          "MeMe là công cụ hỗ trợ quản lý và theo dõi tài chính cá nhân, không phải tổ chức tín dụng, ngân hàng, đơn vị tư vấn đầu tư hoặc tổ chức cung cấp dịch vụ tài chính được cấp phép.",
          "Các báo cáo, phân tích và dự báo chỉ có mục đích tham khảo, không được xem là cam kết về kết quả tài chính hoặc lời khuyên đầu tư.",
          "Người dùng tự chịu trách nhiệm đối với các quyết định tài chính được đưa ra dựa trên thông tin tham khảo từ phần mềm, trong phạm vi pháp luật cho phép."
        ]
      }
    ]
  },
  {
    id: "termination",
    title: "11. Tạm ngừng và chấm dứt tài khoản",
    subsections: [
      {
        title: "11.1. Người dùng chủ động chấm dứt",
        content: [
          "Người dùng có thể ngừng sử dụng dịch vụ hoặc gửi yêu cầu xóa tài khoản thông qua các kênh hỗ trợ được MeMe cung cấp.",
          "Trước khi yêu cầu xóa tài khoản, người dùng nên sao lưu những dữ liệu quan trọng cần giữ lại.",
          "Việc xóa tài khoản có thể làm mất khả năng truy cập lịch sử giao dịch, ngân sách và các báo cáo liên quan."
        ]
      },
      {
        title: "11.2. MeMe tạm ngừng hoặc chấm dứt quyền sử dụng",
        content: [
          "MeMe có thể tạm ngừng hoặc chấm dứt quyền sử dụng tài khoản khi phát hiện hành vi vi phạm nghiêm trọng điều khoản, có nguy cơ gây ảnh hưởng đến an toàn hệ thống hoặc khi có yêu cầu hợp pháp từ cơ quan có thẩm quyền.",
          "Khi điều kiện cho phép, người dùng sẽ được thông báo về lý do và phạm vi xử lý.",
          "Việc chấm dứt tài khoản không làm mất đi các nghĩa vụ pháp lý đã phát sinh trước thời điểm chấm dứt."
        ]
      },
      {
        title: "11.3. Xử lý dữ liệu sau khi chấm dứt",
        content: [
          "Dữ liệu cá nhân được xử lý theo yêu cầu xóa dữ liệu, Chính sách bảo mật và các quy định pháp luật có liên quan.",
          "Một số dữ liệu có thể tiếp tục được lưu giữ khi cần thiết để thực hiện nghĩa vụ pháp lý hoặc giải quyết tranh chấp hợp pháp."
        ]
      }
    ]
  },
  {
    id: "changes",
    title: "12. Thay đổi điều khoản sử dụng",
    content: [
      "MeMe có quyền điều chỉnh, bổ sung hoặc cập nhật điều khoản sử dụng nhằm phù hợp với sự thay đổi của phần mềm, chức năng dịch vụ, yêu cầu kỹ thuật và quy định pháp luật.",
      "Các nội dung thay đổi sẽ được cập nhật trên trang điều khoản sử dụng hoặc thông báo thông qua các phương thức phù hợp.",
      "Đối với những thay đổi quan trọng có ảnh hưởng đáng kể đến quyền và nghĩa vụ của người dùng, MeMe sẽ cố gắng thông báo trước khi nội dung mới có hiệu lực.",
      "Ngày cập nhật mới nhất sẽ được hiển thị trên trang này để người dùng thuận tiện theo dõi.",
      "Người dùng nên thường xuyên kiểm tra điều khoản sử dụng để nắm được các quy định hiện hành."
    ]
  },
  {
    id: "disputes",
    title: "13. Giải quyết khiếu nại và tranh chấp",
    content: [
      "Trong quá trình sử dụng MeMe, nếu phát sinh vấn đề, khiếu nại hoặc tranh chấp, người dùng có thể liên hệ bộ phận hỗ trợ để được tiếp nhận và xem xét.",
      "Các bên ưu tiên giải quyết vấn đề thông qua trao đổi, thương lượng và hòa giải trên tinh thần thiện chí, tôn trọng quyền và lợi ích hợp pháp của nhau.",
      "Nếu không thể giải quyết thông qua thương lượng, tranh chấp sẽ được xử lý theo quy định pháp luật Việt Nam và thẩm quyền của cơ quan giải quyết tranh chấp có liên quan.",
      "Không nội dung nào trong điều khoản này được hiểu là loại trừ các quyền hợp pháp mà người dùng được hưởng theo quy định pháp luật."
    ]
  },
  {
    id: "contact",
    title: "14. Thông tin liên hệ và hỗ trợ",
    content: [
      "Nếu có thắc mắc, yêu cầu hỗ trợ hoặc phản ánh liên quan đến điều khoản sử dụng, người dùng có thể liên hệ với bộ phận hỗ trợ MeMe thông qua các kênh liên hệ chính thức."
    ],
    items: [
      "Đơn vị tiếp nhận: Bộ phận hỗ trợ MeMe.",
      "Email: support@memefinance.vn.",
      "Website: MeMe Finance.",
      "Nội dung tiếp nhận: Hỗ trợ tài khoản, giao dịch, lỗi kỹ thuật, khiếu nại và các vấn đề liên quan đến việc sử dụng phần mềm."
    ],
    subsections: [
      {
        title: "14.1. Hiệu lực điều khoản",
        content: [
          "Điều khoản sử dụng này có hiệu lực kể từ ngày được công bố hoặc ngày có hiệu lực được thông báo trên hệ thống.",
          "Nếu một quy định trong điều khoản bị xác định là không phù hợp với pháp luật, các quy định còn lại vẫn tiếp tục có hiệu lực trong phạm vi được pháp luật cho phép.",
          "MeMe trân trọng sự tin tưởng và hợp tác của người dùng trong quá trình sử dụng phần mềm."
        ]
      }
    ]
  }
];

const TermsPage: React.FC = () => {
  const [activeSection, setActiveSection] = useState("acceptance");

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

        {/* PAGE HEADER */}
        <div className="mb-10 border-b border-gray-200 pb-8">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900 md:text-4xl">
            Điều khoản sử dụng
          </h1>

          <p className="mt-4 max-w-3xl text-base leading-7 text-gray-600">
            Các quy định về quyền, nghĩa vụ và trách nhiệm của người dùng
            khi đăng ký và sử dụng phần mềm quản lý tài chính cá nhân MeMe.
          </p>

          <p className="mt-4 text-sm text-gray-500">
            Ngày cập nhật: 12/12/2026
          </p>
        </div>

        {/* MAIN LAYOUT */}
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[250px_minmax(0,1fr)]">

          {/* SIDEBAR */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="border-l-2 border-gray-200 pl-4">

              <h2 className="mb-5 text-xs font-bold uppercase tracking-wider text-gray-500">
                Danh mục điều khoản
              </h2>

              <nav className="space-y-1">
                {TERMS_SECTIONS.map((section) => (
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

          {/* MAIN CONTENT */}
          <main className="min-w-0">
            <div className="max-w-3xl">

              <p className="mb-10 text-sm leading-7 text-gray-600">
                Điều khoản sử dụng áp dụng đối với tất cả người dùng
                đăng ký, truy cập và sử dụng phần mềm MeMe.
                Vui lòng đọc kỹ các quy định dưới đây trước khi sử dụng dịch vụ.
              </p>

              {TERMS_SECTIONS.map((section) => (
                <section
                  key={section.id}
                  id={section.id}
                  className="mb-12 scroll-mt-28"
                >

                  <h2 className="mb-5 border-b border-gray-200 pb-3 text-xl font-bold text-gray-900">
                    {section.title}
                  </h2>

                  {/* PARAGRAPHS */}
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

                  {/* SUBSECTIONS */}
                  {section.subsections?.map((subsection) => (
                    <div key={subsection.title} className="mt-6">

                      <h3 className="mb-3 text-base font-semibold text-gray-900">
                        {subsection.title}
                      </h3>

                      <div className="space-y-3">
                        {subsection.content.map((paragraph, index) => (
                          <p
                            key={index}
                            className="text-[15px] leading-7 text-gray-700 text-justify"
                          >
                            {paragraph}
                          </p>
                        ))}
                      </div>

                    </div>
                  ))}

                  {/* LIST ITEMS */}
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

              {/* FINAL NOTICE */}
              <div className="border-t border-gray-200 pt-6">
                <p className="text-sm leading-7 text-gray-600">
                  MeMe cảm ơn người dùng đã tin tưởng và lựa chọn
                  sử dụng phần mềm. Chúng tôi cam kết không ngừng
                  cải thiện chất lượng dịch vụ, bảo vệ quyền lợi
                  người dùng và xây dựng môi trường quản lý tài chính
                  cá nhân an toàn, minh bạch và thuận tiện.
                </p>
              </div>

            </div>
          </main>

        </div>
      </div>
    </div>
  );
};

export default TermsPage;
